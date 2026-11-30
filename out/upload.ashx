<%@ WebHandler Language="C#" Class="PhotoUpload" %>
// Receives the finished photo (JPEG) from the photobooth page and saves it to ./photos
// so guests can download it by scanning a QR code.
//
// Server requirements (IIS):
//   - ASP.NET 4.x enabled, and the site's app pool set to ".NET CLR v4.0" (not "No Managed Code")
//   - the app pool identity (e.g. IIS AppPool\Photobooth) needs Modify permission on the ./photos folder
//   - for guests' phones: ./photos and photo.html must allow Anonymous Authentication
//
// Written in C# 5 syntax so it compiles with the default ASP.NET 4.x compiler.

using System;
using System.IO;
using System.Security.Cryptography;
using System.Web;

public class PhotoUpload : IHttpHandler
{
    const int MaxBytes = 10 * 1024 * 1024; // 10 MB
    const int KeepDays = 7;                 // photos older than this are deleted

    public void ProcessRequest(HttpContext ctx)
    {
        HttpResponse res = ctx.Response;
        res.ContentType = "application/json";
        res.Cache.SetCacheability(HttpCacheability.NoCache);

        if (ctx.Request.HttpMethod != "POST")
        {
            Fail(res, 405, "POST only");
            return;
        }
        if (ctx.Request.ContentLength <= 0 || ctx.Request.ContentLength > MaxBytes)
        {
            Fail(res, 413, "file too large or empty");
            return;
        }

        byte[] data;
        using (MemoryStream ms = new MemoryStream())
        {
            ctx.Request.InputStream.CopyTo(ms);
            data = ms.ToArray();
        }

        // accept JPEG only (magic bytes FF D8 FF)
        if (data.Length < 3 || data[0] != 0xFF || data[1] != 0xD8 || data[2] != 0xFF)
        {
            Fail(res, 415, "JPEG only");
            return;
        }

        string folder = Path.Combine(Path.GetDirectoryName(ctx.Request.PhysicalPath), "photos");
        Directory.CreateDirectory(folder);

        string id = RandomId();
        File.WriteAllBytes(Path.Combine(folder, id + ".jpg"), data);

        Cleanup(folder);

        res.Write("{\"id\":\"" + id + "\"}");
    }

    static string RandomId()
    {
        byte[] bytes = new byte[16];
        using (RNGCryptoServiceProvider rng = new RNGCryptoServiceProvider())
        {
            rng.GetBytes(bytes);
        }
        return BitConverter.ToString(bytes).Replace("-", "").ToLowerInvariant(); // 32 hex chars
    }

    static void Cleanup(string folder)
    {
        DateTime limit = DateTime.UtcNow.AddDays(-KeepDays);
        foreach (string f in Directory.GetFiles(folder, "*.jpg"))
        {
            try
            {
                if (File.GetLastWriteTimeUtc(f) < limit) File.Delete(f);
            }
            catch { /* file in use: try again next time */ }
        }
    }

    static void Fail(HttpResponse res, int status, string message)
    {
        res.StatusCode = status;
        res.TrySkipIisCustomErrors = true;
        res.Write("{\"error\":\"" + message + "\"}");
    }

    public bool IsReusable { get { return true; } }
}
