# Compiles ShowcaseDirector.dll against the game's own assemblies and injects it into a COPY of the build.
# Usage: .\build.ps1 -Build <path to copied Build folder>
param([Parameter(Mandatory)][string]$Build)
$ErrorActionPreference = 'Stop'
$data = Join-Path $Build 'IGUGameJam2023_Data'
$man = Join-Path $data 'Managed'
$src = Get-ChildItem (Join-Path $PSScriptRoot '*.cs') | ForEach-Object FullName
$refs = 'mscorlib','netstandard','System','System.Core','UnityEngine','UnityEngine.CoreModule','UnityEngine.PhysicsModule',
        'UnityEngine.ImageConversionModule','UnityEngine.ScreenCaptureModule','UnityEngine.IMGUIModule','UnityEngine.AnimationModule',
        'UnityEngine.UIElementsModule','UnityEngine.TextRenderingModule','UnityEngine.AudioModule','Unity.InputSystem','Cinemachine',
        'Unity.RenderPipelines.Core.Runtime','Unity.RenderPipelines.Universal.Runtime' |
        ForEach-Object { '/r:' + (Join-Path $man "$_.dll") }
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $csc /nologo /noconfig /nostdlib+ /target:library /optimize+ /nowarn:1701,1702 "/out:$(Join-Path $man 'ShowcaseDirector.dll')" $refs $src
if ($LASTEXITCODE -ne 0) { throw 'compile failed' }

# register assembly (idempotent)
$sa = Join-Path $data 'ScriptingAssemblies.json'
$j = Get-Content $sa -Raw | ConvertFrom-Json
if ($j.names -notcontains 'ShowcaseDirector.dll') {
  $j.names += 'ShowcaseDirector.dll'; $j.types += 16
  ($j | ConvertTo-Json -Compress -Depth 5) | Set-Content $sa -Encoding ascii
}
$ri = Join-Path $data 'RuntimeInitializeOnLoads.json'
$r = Get-Content $ri -Raw | ConvertFrom-Json
if (-not ($r.root | Where-Object assemblyName -eq 'ShowcaseDirector')) {
  $r.root += [pscustomobject]@{ assemblyName='ShowcaseDirector'; nameSpace=''; className='ShowcaseBoot'; methodName='Init'; loadTypes=0; isUnityClass=$false }
  ($r | ConvertTo-Json -Compress -Depth 5) | Set-Content $ri -Encoding ascii
}
'built + injected'
