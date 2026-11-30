#Requires -RunAsAdministrator
<#
.SYNOPSIS
  Publish the Photobooth static build (./out) to IIS.

.DESCRIPTION
  1. (optional) enables the IIS Windows features      -InstallIIS
  2. builds the site with `npm run build`               (skip with -SkipBuild)
  3. copies ./out to C:\inetpub\photobooth
  4. creates/updates the IIS app pool + website
  5. adds an HTTPS binding (self-signed cert, or your own via -CertThumbprint)
     -> the camera only works over HTTPS (or http://localhost on this PC)
  6. (optional) opens the ports in Windows Firewall    -OpenFirewall

.EXAMPLE
  .\deploy-iis.ps1 -InstallIIS                 # first time on a PC without IIS
  .\deploy-iis.ps1                              # redeploy after code changes
  .\deploy-iis.ps1 -CertThumbprint 1A2B3C...    # use a certificate issued by IT
  .\deploy-iis.ps1 -OpenFirewall                # allow phones / other PCs on the LAN
#>
param(
  [string]$SiteName = 'Photobooth',
  [string]$SitePath = 'C:\inetpub\photobooth',
  [int]$HttpPort = 8080,
  [int]$HttpsPort = 8443,
  [string]$CertThumbprint = '',
  [switch]$InstallIIS,
  [switch]$NoHttps,
  [switch]$OpenFirewall,
  [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }

# ---------------------------------------------------------------- 1. IIS
Step 'Checking IIS'
if (-not (Get-Service W3SVC -ErrorAction SilentlyContinue)) {
  if (-not $InstallIIS) {
    throw 'IIS is not installed. Re-run with -InstallIIS (on a company PC you may need IT to allow this).'
  }
  Write-Host 'Enabling IIS features (this can take a few minutes)...'
  if (Get-Command Install-WindowsFeature -ErrorAction SilentlyContinue) {
    # Windows Server
    Install-WindowsFeature Web-Server, Web-Static-Content, Web-Default-Doc, Web-Http-Errors, Web-Stat-Compression, Web-Filtering, Web-Mgmt-Console, Web-Scripting-Tools, Web-Asp-Net45 | Out-Null
  } else {
    # Windows 10 / 11  (ASP.NET 4.x is needed for upload.ashx -> QR download)
    $features = 'IIS-WebServerRole', 'IIS-WebServer', 'IIS-CommonHttpFeatures', 'IIS-StaticContent', 'IIS-DefaultDocument',
                'IIS-HttpErrors', 'IIS-HttpCompressionStatic', 'IIS-RequestFiltering', 'IIS-ManagementConsole', 'IIS-ManagementScriptingTools',
                'NetFx4Extended-ASPNET45', 'IIS-NetFxExtensibility45', 'IIS-ISAPIExtensions', 'IIS-ISAPIFilter', 'IIS-ASPNET45'
    Enable-WindowsOptionalFeature -Online -All -NoRestart -FeatureName $features | Out-Null
  }
}
if ((Get-Service W3SVC).Status -ne 'Running') { Start-Service W3SVC }
Import-Module WebAdministration

# ---------------------------------------------------------------- 2. build
$out = Join-Path $root 'out'
if (-not $SkipBuild) {
  Step 'Building static site (npm run build)'
  Push-Location $root
  try {
    if (-not (Test-Path (Join-Path $root 'node_modules'))) { npm install; if ($LASTEXITCODE) { throw 'npm install failed' } }
    npm run build
    if ($LASTEXITCODE) { throw 'npm run build failed' }
  } finally { Pop-Location }
}
if (-not (Test-Path (Join-Path $out 'index.html'))) { throw "Build output not found: $out\index.html" }

# ---------------------------------------------------------------- 3. copy files
Step "Copying files to $SitePath"
New-Item -ItemType Directory -Force -Path $SitePath | Out-Null
# /XD photos: keep guests' uploaded photos when redeploying
robocopy $out $SitePath /MIR /XD (Join-Path $SitePath 'photos') /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed (exit $LASTEXITCODE)" }
icacls $SitePath /grant 'IIS_IUSRS:(OI)(CI)RX' /T /Q | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $SitePath 'photos') | Out-Null

# ---------------------------------------------------------------- 4. app pool + site
Step "Configuring IIS site '$SiteName'"
$pool = $SiteName
if (-not (Test-Path "IIS:\AppPools\$pool")) { New-WebAppPool -Name $pool | Out-Null }
Set-ItemProperty "IIS:\AppPools\$pool" -Name managedRuntimeVersion -Value 'v4.0'   # .NET CLR v4.0 for upload.ashx
# the app pool may write uploaded photos (QR download) into ./photos only
icacls (Join-Path $SitePath 'photos') /grant "IIS AppPool\$($pool):(OI)(CI)M" /Q | Out-Null

if (Test-Path "IIS:\Sites\$SiteName") {
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $SitePath
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name applicationPool -Value $pool
} else {
  $clash = Get-WebBinding | Where-Object { $_.bindingInformation -like "*:$($HttpPort):*" }
  if ($clash) { throw "Port $HttpPort is already used by another IIS site. Re-run with -HttpPort <other port>." }
  New-Website -Name $SiteName -PhysicalPath $SitePath -Port $HttpPort -ApplicationPool $pool | Out-Null
}
if (-not (Get-WebBinding -Name $SiteName -Protocol http -Port $HttpPort)) {
  New-WebBinding -Name $SiteName -Protocol http -Port $HttpPort
}

# ---------------------------------------------------------------- 5. HTTPS
$hostName = $env:COMPUTERNAME
$ips = @(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -ExpandProperty IPAddress)

if (-not $NoHttps) {
  Step 'Configuring HTTPS'
  if (-not $CertThumbprint) {
    $friendly = "$SiteName self-signed"
    $cert = Get-ChildItem Cert:\LocalMachine\My |
      Where-Object { $_.FriendlyName -eq $friendly -and $_.NotAfter -gt (Get-Date).AddDays(14) } |
      Select-Object -First 1
    if (-not $cert) {
      $fqdn = try { [System.Net.Dns]::GetHostEntry($hostName).HostName } catch { $hostName }
      $names = @($hostName, $fqdn, 'localhost') | Select-Object -Unique
      $san = (@($names | ForEach-Object { "DNS=$_" }) + @($ips | ForEach-Object { "IPAddress=$_" })) -join '&'
      $cert = New-SelfSignedCertificate -CertStoreLocation Cert:\LocalMachine\My -Subject "CN=$hostName" `
        -FriendlyName $friendly -NotAfter (Get-Date).AddYears(2) -TextExtension @("2.5.29.17={text}$san")
      Write-Host "Created self-signed certificate $($cert.Thumbprint)"
    }
    $CertThumbprint = $cert.Thumbprint
  }
  if (-not (Get-WebBinding -Name $SiteName -Protocol https -Port $HttpsPort)) {
    New-WebBinding -Name $SiteName -Protocol https -Port $HttpsPort
  }
  $sslPath = "IIS:\SslBindings\0.0.0.0!$HttpsPort"
  if (Test-Path $sslPath) { Remove-Item $sslPath }
  (Get-WebBinding -Name $SiteName -Protocol https -Port $HttpsPort).AddSslCertificate($CertThumbprint, 'My')
}

# ---------------------------------------------------------------- 6. firewall (optional)
if ($OpenFirewall) {
  Step 'Opening Windows Firewall ports (Domain/Private networks only)'
  $rule = "$SiteName (IIS)"
  Get-NetFirewallRule -DisplayName $rule -ErrorAction SilentlyContinue | Remove-NetFirewallRule
  $ports = @($HttpPort); if (-not $NoHttps) { $ports += $HttpsPort }
  New-NetFirewallRule -DisplayName $rule -Direction Inbound -Protocol TCP -LocalPort $ports -Action Allow -Profile Domain, Private | Out-Null
}

# ---------------------------------------------------------------- 7. start
if ((Get-WebAppPoolState -Name $pool).Value -ne 'Started') { Start-WebAppPool -Name $pool }
if ((Get-Website -Name $SiteName).State -ne 'Started') { Start-Website -Name $SiteName }

Step 'Done!'
Write-Host "  On this PC (camera OK):   http://localhost:$HttpPort" -ForegroundColor Green
if (-not $NoHttps) {
  Write-Host "  From other devices:       https://$($hostName):$HttpsPort" -ForegroundColor Green
  foreach ($ip in $ips) { Write-Host "                            https://$($ip):$HttpsPort" -ForegroundColor Green }
  Write-Host '  (self-signed certificate: the browser shows a warning the first time -> Advanced -> Continue)' -ForegroundColor DarkGray
}
if (-not $OpenFirewall) { Write-Host '  Other devices blocked? Re-run with -OpenFirewall' -ForegroundColor DarkGray }
