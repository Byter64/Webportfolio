// Showcase Director for "Tony Blob's Pro Bouncer" (IGU Game Jam 2023 build).
// Injected via ScriptingAssemblies.json + RuntimeInitializeOnLoads.json into a COPY of the build.
// Modes (command line):  -showcase-mode probe|shoot   -showcase-out <folder>
// C# 5 (compiled with the .NET Framework csc against the game's own Managed/*.dll).
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using UnityEngine;

public static class ShowcaseBoot
{
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    public static void Init()
    {
        string mode = Arg("-showcase-mode");
        if (string.IsNullOrEmpty(mode)) return;
        var go = new GameObject("~ShowcaseDirector");
        UnityEngine.Object.DontDestroyOnLoad(go);
        var d = go.AddComponent<ShowcaseDirector>();
        d.mode = mode;
        d.outDir = Arg("-showcase-out") ?? Path.Combine(Application.dataPath, "../showcase_out");
        Directory.CreateDirectory(d.outDir);
    }

    public static string Arg(string name)
    {
        var a = Environment.GetCommandLineArgs();
        for (int i = 0; i < a.Length - 1; i++) if (a[i] == name) return a[i + 1];
        return null;
    }
}

public partial class ShowcaseDirector : MonoBehaviour
{
    public string mode;
    public string outDir;
    StringBuilder log = new StringBuilder();

    void Log(string s) { log.AppendLine(s); File.WriteAllText(Path.Combine(outDir, "showcase_log.txt"), log.ToString()); }

    IEnumerator Start()
    {
        Log("Showcase " + mode + " · Unity " + Application.unityVersion);
        if (mode == "probe") { yield return Probe(); Application.Quit(); }
        else if (mode == "shoot") { yield return Shoot(); Application.Quit(); }
    }

    // ---------- PROBE ----------
    IEnumerator Probe()
    {
        yield return new WaitForSeconds(4f);
        var sb = new StringBuilder();
        var scene = UnityEngine.SceneManagement.SceneManager.GetActiveScene();
        sb.AppendLine("SCENE " + scene.name);
        foreach (var root in scene.GetRootGameObjects()) Dump(root.transform, 0, sb);

        Bounds b = new Bounds(); bool has = false;
        foreach (var r in FindObjectsOfType<Renderer>())
        {
            if (!has) { b = r.bounds; has = true; } else b.Encapsulate(r.bounds);
        }
        sb.AppendLine("WORLD BOUNDS center=" + b.center + " size=" + b.size);
        var cam = Camera.main;
        if (cam != null)
        {
            sb.AppendLine("MAIN CAMERA " + cam.name + " pos=" + cam.transform.position + " fov=" + cam.fieldOfView);
            foreach (var c in cam.GetComponents<Component>()) sb.AppendLine("  cam comp " + c.GetType().FullName);
        }
        var asm = AppDomain.CurrentDomain.GetAssemblies().FirstOrDefault(a => a.GetName().Name == "Assembly-CSharp");
        if (asm != null)
        {
            foreach (var t in asm.GetTypes())
            {
                if (!typeof(MonoBehaviour).IsAssignableFrom(t)) continue;
                sb.AppendLine("TYPE " + t.FullName);
                foreach (var f in t.GetFields(BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly))
                    sb.AppendLine("   f " + f.FieldType.Name + " " + f.Name);
                foreach (var m in t.GetMethods(BindingFlags.Instance | BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly))
                    sb.AppendLine("   m " + m.ReturnType.Name + " " + m.Name + "(" + string.Join(", ", m.GetParameters().Select(p => p.ParameterType.Name + " " + p.Name).ToArray()) + ")");
            }
        }
        File.WriteAllText(Path.Combine(outDir, "probe.txt"), sb.ToString());
        Log("probe written");
    }

    void Dump(Transform t, int depth, StringBuilder sb)
    {
        if (depth > 4) return;
        var comps = t.GetComponents<Component>().Where(c => c != null && !(c is Transform)).Select(c => c.GetType().Name).ToArray();
        sb.AppendLine(new string(' ', depth * 2) + t.name + (t.gameObject.activeInHierarchy ? "" : " [off]") + " pos=" + t.position.ToString("F1") + " [" + string.Join(",", comps) + "]");
        // collapse long lists of repeated children
        int shown = 0;
        foreach (Transform c in t) { if (shown++ > 40) { sb.AppendLine(new string(' ', depth * 2 + 2) + "..."); break; } Dump(c, depth + 1, sb); }
    }
}
