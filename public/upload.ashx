<%@ WebHandler Language="C#" Class="PhotoUpload" %>
// Receives the finished photo (JPEG) from the photobooth page and saves it to ./photos
// so guests can download it by scanning a QR code.
//   POST upload.ashx           body = JPEG       -> {"id":"<32 hex>"}
//   POST upload.ashx?id=<id>   body = MP4/WebM   -> attaches the frame video to that photo
//
// Server requirements (IIS):
//   - ASP.NET 4.x enabled, and the site's app pool set to ".NET CLR v4.0" (not "No Managed Code")
//   - the app pool identity (e.g. IIS AppPool\Photobooth) needs Modify permission on the ./photos folder
//   - for guests' phones: ./photos and photo.html must allow Anonymous Authentication
//   - web.config raises the ASP.NET upload limit (default 4 MB) so videos fit
//
// Written in C# 5 syntax so it compiles with the default ASP.NET 4.x compiler.

using System;
using System.IO;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Web;

public class PhotoUpload : IHttpHandler
{
    const int MaxBytes = 10 * 1024 * 1024;      // 10 MB photo
    const int MaxVideoBytes = 30 * 1024 * 1024; // 30 MB video
    const int KeepDays = 7;                      // files older than this are deleted
    const int VideoWindowMinutes = 30;           // a video can only be attached to a recent photo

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

        string videoFor = ctx.Request.QueryString["id"];
        bool isVideo = !String.IsNullOrEmpty(videoFor);
        int limit = isVideo ? MaxVideoBytes : MaxBytes;

        if (ctx.Request.ContentLength <= 0 || ctx.Request.ContentLength > limit)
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

        string folder = Path.Combine(Path.GetDirectoryName(ctx.Request.PhysicalPath), "photos");
        Directory.CreateDirectory(folder);

        if (isVideo)
        {
            SaveVideo(res, folder, videoFor, data);
            return;
        }

        // accept JPEG only (magic bytes FF D8 FF)
        if (data.Length < 3 || data[0] != 0xFF || data[1] != 0xD8 || data[2] != 0xFF)
        {
            Fail(res, 415, "JPEG only");
            return;
        }

        string id = RandomId();
        File.WriteAllBytes(Path.Combine(folder, id + ".jpg"), data);

        Cleanup(folder);

        res.Write("{\"id\":\"" + id + "\"}");
    }

    static void SaveVideo(HttpResponse res, string folder, string id, byte[] data)
    {
        if (!Regex.IsMatch(id, "^[a-f0-9]{32}$"))
        {
            Fail(res, 400, "bad id");
            return;
        }
        string ext = VideoExt(data);
        if (ext == null)
        {
            Fail(res, 415, "MP4/WebM only");
            return;
        }
        string photo = Path.Combine(folder, id + ".jpg");
        if (!File.Exists(photo) || File.GetLastWriteTimeUtc(photo) < DateTime.UtcNow.AddMinutes(-VideoWindowMinutes))
        {
            Fail(res, 404, "photo not found");
            return;
        }
        if (File.Exists(Path.Combine(folder, id + ".mp4")) || File.Exists(Path.Combine(folder, id + ".webm")))
        {
            Fail(res, 409, "video already uploaded");
            return;
        }
        File.WriteAllBytes(Path.Combine(folder, id + "." + ext), data);
        res.Write("{\"id\":\"" + id + "\",\"video\":\"" + ext + "\"}");
    }

    // MP4: "ftyp" at byte 4. WebM: EBML header 1A 45 DF A3.
    static string VideoExt(byte[] d)
    {
        if (d.Length > 12 && d[4] == (byte)'f' && d[5] == (byte)'t' && d[6] == (byte)'y' && d[7] == (byte)'p') return "mp4";
        if (d.Length > 4 && d[0] == 0x1A && d[1] == 0x45 && d[2] == 0xDF && d[3] == 0xA3) return "webm";
        return null;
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
        foreach (string pattern in new string[] { "*.jpg", "*.mp4", "*.webm" })
        {
            foreach (string f in Directory.GetFiles(folder, pattern))
            {
                try
                {
                    if (File.GetLastWriteTimeUtc(f) < limit) File.Delete(f);
                }
                catch { /* file in use: try again next time */ }
            }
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
