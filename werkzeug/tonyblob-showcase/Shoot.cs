// Scripted cinematic shots. Renders each shot frame by frame (fixed 30 fps game time) into JPG sequences.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.UIElements;

public partial class ShowcaseDirector
{
    const int W = 1920, H = 1080, FPS = 30;
    Camera cam;
    RenderTexture rt;
    Texture2D tex;
    GameObject player;
    Component pc;          // PlayerController
    Rigidbody rb;
    Animator anim;
    DepthOfField dof;
    Volume volume;
    const float FloorY = -3.3f;
    TrailRenderer trail;
    void Trail(bool on) { if (trail != null) { trail.Clear(); trail.emitting = on; } }

    // hop route across the sandbox floor (x, z, hop height)
    static readonly Vector3[] Route = {
        new Vector3(0,0,0), new Vector3(-60,0,-70), new Vector3(-130,0,-130), new Vector3(-175,0,-60),
        new Vector3(-120,0,30), new Vector3(-40,0,110), new Vector3(60,0,140), new Vector3(140,0,70),
        new Vector3(120,0,-30), new Vector3(40,0,-80), new Vector3(0,0,0)
    };
    static readonly float[] HopH = { 45, 70, 55, 90, 60, 75, 50, 85, 60, 70 };

    IEnumerator Shoot()
    {
        string only = ShowcaseBoot.Arg("-showcase-shots"); // e.g. "title,orbit"
        yield return new WaitForSeconds(3f);
        Setup();
        Time.captureFramerate = FPS;

        if (Want(only, "title")) yield return ShotTitle();
        Teleport(new Vector3(0, FloorY, 0));
        if (Want(only, "orbit")) yield return ShotOrbit();
        if (Want(only, "chase")) yield return ShotChase();
        if (Want(only, "slowmo")) yield return ShotSlowmo();
        if (Want(only, "plan")) yield return ShotPlan();
        if (Want(only, "cannon")) yield return ShotCannon();
        Time.captureFramerate = 0;
        Log("done");
    }

    static bool Want(string only, string s) { return string.IsNullOrEmpty(only) || ("," + only + ",").Contains("," + s + ","); }

    // ---------- setup ----------
    void Setup()
    {
        cam = Camera.main;
        foreach (var c in cam.GetComponents<Behaviour>())
            if (c.GetType().Name == "CinemachineBrain") c.enabled = false;
        rt = new RenderTexture(W, H, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB);
        rt.antiAliasing = 4;
        cam.targetTexture = rt;
        tex = new Texture2D(W, H, TextureFormat.RGB24, false);

        foreach (var d in FindObjectsOfType<UIDocument>())
            if (d.rootVisualElement != null) d.rootVisualElement.style.display = DisplayStyle.None;

        player = GameObject.Find("Player");
        pc = player.GetComponent("PlayerController");
        rb = player.GetComponent<Rigidbody>();
        anim = player.GetComponentInChildren<Animator>();
        try
        {
            var tr = player.AddComponent<TrailRenderer>();
            tr.time = 0.12f; tr.startWidth = 1.3f; tr.endWidth = 0f; tr.minVertexDistance = 0.5f;
            tr.sharedMaterial = player.GetComponent<MeshRenderer>().sharedMaterial;
            tr.shadowCastingMode = ShadowCastingMode.Off;
            trail = tr; trail.emitting = false;
        }
        catch (Exception e) { Log("trail failed " + e.Message); }
        Log("player " + player.transform.position + " scale " + player.transform.lossyScale + " anim " + (anim != null));

        try
        {
            var acd = cam.GetComponent<UniversalAdditionalCameraData>();
            if (acd != null) acd.renderPostProcessing = true;
            var go = new GameObject("~ShowcaseVolume");
            volume = go.AddComponent<Volume>();
            volume.isGlobal = true; volume.priority = 100;
            var prof = ScriptableObject.CreateInstance<VolumeProfile>();
            dof = prof.Add<DepthOfField>(true);
            dof.mode.Override(DepthOfFieldMode.Bokeh);
            dof.active = false;
            volume.profile = prof;
            Log("dof ready");
        }
        catch (Exception e) { Log("dof failed " + e.Message); }
    }

    void SetDof(bool on, float focus, float focal, float aperture)
    {
        if (dof == null) return;
        dof.active = on;
        dof.focusDistance.Override(focus);
        dof.focalLength.Override(focal);
        dof.aperture.Override(aperture);
    }

    void Kinematic(bool k)
    {
        ((Behaviour)pc).enabled = !k;
        rb.isKinematic = k;
        if (!k) { rb.velocity = Vector3.zero; }
    }

    void Teleport(Vector3 p)
    {
        Kinematic(true);
        player.transform.position = p;
    }

    void Anim(bool bounce, bool grounded)
    {
        if (anim == null) return;
        try { anim.SetBool("b_bounce", bounce); anim.SetBool("b_isGrounded", grounded); anim.SetBool("b_falling", !grounded && !bounce); } catch { }
    }

    // position along the hop route at route-time t (seconds); hopDur seconds per hop
    Vector3 RoutePos(float t, float hopDur, out Vector3 dir, out float phase)
    {
        int n = Route.Length - 1;
        float f = t / hopDur;
        int i = Mathf.Clamp((int)f, 0, n - 1);
        float u = Mathf.Clamp01(f - i);
        Vector3 a = Route[i], b = Route[i + 1];
        Vector3 p = Vector3.Lerp(a, b, u);
        // squash near contact: hold briefly at ground
        float hu = Mathf.Clamp01((u - 0.06f) / 0.94f);
        p.y = FloorY + 4f * HopH[i] * hu * (1 - hu);
        dir = (b - a); dir.y = 0; dir.Normalize();
        phase = u;
        return p;
    }

    void PlaceTony(float routeT, float hopDur)
    {
        Vector3 dir; float ph;
        var p = RoutePos(routeT, hopDur, out dir, out ph);
        player.transform.position = p;
        if (dir.sqrMagnitude > 0.01f) player.transform.rotation = Quaternion.LookRotation(dir);
        Anim(ph > 0.06f, ph <= 0.06f);
    }

    IEnumerator Frame(string shot, int i)
    {
        yield return new WaitForEndOfFrame();
        RenderTexture.active = rt;
        tex.ReadPixels(new Rect(0, 0, W, H), 0, 0);
        RenderTexture.active = null;
        var dir = Path.Combine(outDir, shot);
        Directory.CreateDirectory(dir);
        File.WriteAllBytes(Path.Combine(dir, "f_" + i.ToString("D4") + ".jpg"), tex.EncodeToJPG(92));
        yield return null;
    }

    void Look(Vector3 pos, Vector3 target, float fov)
    {
        cam.transform.position = pos;
        cam.transform.rotation = Quaternion.LookRotation(target - pos);
        cam.fieldOfView = fov;
    }

    static float Ease(float x) { return x * x * (3 - 2 * x); }

    // ---------- shots ----------
    IEnumerator ShotTitle()
    {
        int n = 3 * FPS;
        Kinematic(true);
        var title = new Vector3(1f, 329f, 36.9f);
        var start = new Vector3(-6f, 343f, 92f);
        var end = new Vector3(2f, 334f, 66f);
        SetDof(false, 0, 0, 0);
        for (int i = 0; i < n; i++)
        {
            float u = Ease(i / (float)(n - 1));
            Look(Vector3.Lerp(start, end, u), title + Vector3.down * 1.5f, 55);
            Anim(false, true);
            yield return Frame("01_title", i);
        }
    }

    IEnumerator ShotOrbit()
    {
        int n = 8 * FPS; float hop = 1.1f;
        var center = new Vector3(0, 10, 0);
        for (int i = 0; i < n; i++)
        {
            float t = i / (float)FPS;
            PlaceTony(t, hop);
            float a = Mathf.Deg2Rad * Mathf.Lerp(200f, 290f, Ease(i / (float)(n - 1)));
            var pos = center + new Vector3(Mathf.Cos(a) * 235f, 290f, Mathf.Sin(a) * 235f);
            Look(pos, center, 62);
            SetDof(true, Vector3.Distance(pos, center), 260f, 2.2f);
            yield return Frame("02_orbit", i);
        }
        Log("orbit end tony " + player.transform.position);
    }

    IEnumerator ShotChase()
    {
        int n = 6 * FPS; float hop = 1.3f; float t0 = 0f;
        Vector3 smooth = Vector3.zero; bool first = true;
        PlaceTony(t0, hop);
        for (int i = 0; i < n; i++)
        {
            float t = t0 + i / (float)FPS;
            PlaceTony(t, hop);
            Vector3 dir; float ph;
            RoutePos(t, hop, out dir, out ph);
            var tony = player.transform.position;
            var flat = new Vector3(tony.x, FloorY, tony.z);
            var want = flat - dir * 26f + Vector3.up * (12f + (tony.y - FloorY) * 0.75f);
            smooth = first ? want : Vector3.Lerp(smooth, want, 0.25f);
            first = false;
            Look(smooth, tony + Vector3.down * 2f, 58);
            SetDof(true, Vector3.Distance(smooth, tony), 85f, 4f);
            yield return Frame("03_chase", i);
        }
        Trail(false);
    }

    IEnumerator ShotSlowmo()
    {
        int n = 5 * FPS;
        Time.timeScale = 0.35f;
        float gt = 0f;
        // in front of the big title logo (clean backdrop)
        var basePos = new Vector3(-4f, 323.6f, 52f);
        for (int i = 0; i < n; i++)
        {
            gt += Time.deltaTime > 0 ? Time.deltaTime : 0.35f / FPS;
            float period = 0.75f;
            float u = (gt % period) / period;
            float hu = Mathf.Clamp01((u - 0.12f) / 0.88f);
            float h = 4f * 7f * hu * (1 - hu);
            float xoff = Mathf.Lerp(-5f, 9f, Mathf.Clamp01(gt / 1.75f));
            var p = basePos + new Vector3(xoff, h, 0);
            player.transform.position = p;
            player.transform.rotation = Quaternion.LookRotation(new Vector3(1, 0, 0.6f));
            Anim(u > 0.12f, u <= 0.12f);
            var camPos = new Vector3(4f + xoff * 0.6f, 325.2f, 66f);
            Look(camPos, new Vector3(xoff * 0.8f, 326.5f, 50f), 40);
            SetDof(true, Vector3.Distance(camPos, p), 90f, 2.2f);
            yield return Frame("04_slowmo", i);
        }
        Time.timeScale = 1f;
    }

    IEnumerator ShotPlan()
    {
        int n = 4 * FPS; float hop = 0.8f;
        SetDof(false, 0, 0, 0);
        for (int i = 0; i < n; i++)
        {
            PlaceTony(i / (float)FPS, hop);
            float a = Mathf.Lerp(-6f, 6f, i / (float)(n - 1));
            cam.transform.position = new Vector3(0, 950, 0);
            cam.transform.rotation = Quaternion.Euler(90, 90 + a, 0);
            cam.fieldOfView = 33;
            yield return Frame("05_plan", i);
        }
    }

    IEnumerator ShotCannon()
    {
        int n = 7 * FPS;
        // lower cannon of "TwoCannons" shoots straight up to the upper one
        var launcher = new Vector3(245.7f, 1.3f, 293f);
        Kinematic(false);
        player.transform.position = launcher + Vector3.up * 14f;
        player.transform.rotation = Quaternion.LookRotation(Vector3.left);
        try { pc.GetType().GetMethod("SetBounceMode", BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic).Invoke(pc, new object[] { true }); } catch (Exception e) { Log("bounce mode " + e.Message); }
        Trail(true);
        Vector3 look = launcher;
        Vector3 camPos = launcher + new Vector3(-30f, 25f, -75f);
        for (int i = 0; i < n; i++)
        {
            var tony = player.transform.position;
            look = Vector3.Lerp(look, tony, 0.7f);
            // tight side-on follow, kept inside the cage
            var want = tony + new Vector3(18f, 4f, -42f);
            want.y = Mathf.Clamp(want.y, 6f, 300f);
            camPos = Vector3.Lerp(camPos, want, 0.5f);
            Look(camPos, look, 60);
            SetDof(true, Vector3.Distance(camPos, tony), 120f, 4f);
            if (i % 15 == 0) Log("cannon f" + i + " tony " + tony + " v " + rb.velocity);
            yield return Frame("06_cannon", i);
        }
    }
}
