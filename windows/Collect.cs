using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Collect")]
[assembly: AssemblyProduct("Collect")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Collect
{
    const string Game = "https://collect-production-ad12c399.up.railway.app/?app=windows";

    [STAThread]
    static int Main()
    {
        var roots = new[] { Environment.SpecialFolder.ProgramFilesX86,
                            Environment.SpecialFolder.ProgramFiles };
        foreach (var browser in new[] { @"Microsoft\Edge\Application\msedge.exe",
                                        @"Google\Chrome\Application\chrome.exe" })
        {
            foreach (var root in roots)
            {
                string folder = Environment.GetFolderPath(root);
                if (String.IsNullOrEmpty(folder)) continue;
                string path = Path.Combine(folder, browser);
                if (!File.Exists(path)) continue;
                try
                {
                    Process.Start(new ProcessStartInfo(path, "--app=" + Game) { UseShellExecute = false });
                    return 0;
                }
                catch (Win32Exception) { /* Provem el navegador següent. */ }
            }
        }

        try
        {
            Process.Start(new ProcessStartInfo(Game) { UseShellExecute = true });
            return 0;
        }
        catch (Win32Exception)
        {
            MessageBox.Show("No s’ha pogut obrir el joc. Obre aquesta adreça al navegador:\n" + Game,
                "Collect", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
