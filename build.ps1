<#
  Construit l'application desktop NANYA Gestion de bout en bout :
    1. interface React  -> backend/src/main/resources/static
    2. serveur Spring Boot -> backend/target/nanya-backend.jar
    3. JRE embarqué (jlink) -> desktop/jre
    4. installateur Windows -> desktop/dist/NANYA Gestion Setup x.y.z.exe

  Usage :  powershell -ExecutionPolicy Bypass -File build.ps1
  Prérequis : JDK 17+, Node.js 18+, Maven (ou variable MVN pointant vers mvn.cmd)
#>
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

# JDK : JAVA_HOME (sans guillemets parasites) ou java du PATH
$javaHome = ($env:JAVA_HOME -replace '"', '')
if (-not $javaHome -or -not (Test-Path "$javaHome\bin\jlink.exe")) {
    $javaHome = Split-Path -Parent (Split-Path -Parent (Get-Command java).Source)
}
$env:JAVA_HOME = $javaHome
Write-Host "JDK : $javaHome" -ForegroundColor Cyan

$mvn = if ($env:MVN) { $env:MVN } elseif (Get-Command mvn -ErrorAction SilentlyContinue) { 'mvn' } else { "$env:USERPROFILE\tools\apache-maven-3.9.9\bin\mvn.cmd" }

Write-Host "`n[1/4] Interface React" -ForegroundColor Cyan
Push-Location "$root\frontend"
if (-not (Test-Path node_modules)) { npm install --no-audit --no-fund }
npm run build
if ($LASTEXITCODE -ne 0) { throw "Échec du build frontend" }
Pop-Location

Write-Host "`n[2/4] Serveur Spring Boot" -ForegroundColor Cyan
Push-Location "$root\backend"
& $mvn -B -q package -DskipTests
if ($LASTEXITCODE -ne 0) { throw "Échec du build backend" }
Pop-Location

Write-Host "`n[3/4] JRE embarqué" -ForegroundColor Cyan
Push-Location "$root\desktop"
if (-not (Test-Path jre\bin\java.exe)) {
    & "$javaHome\bin\jlink.exe" --add-modules java.base,java.sql,java.naming,java.desktop,java.management,java.security.jgss,java.security.sasl,java.instrument,java.xml,java.logging,java.net.http,java.prefs,java.rmi,java.scripting,java.compiler,java.transaction.xa,jdk.unsupported,jdk.crypto.ec,jdk.zipfs,jdk.naming.dns,jdk.localedata `
        --include-locales=fr,en --strip-debug --no-man-pages --no-header-files --compress=2 --output jre
}

Write-Host "`n[4/4] Installateur Windows" -ForegroundColor Cyan
if (-not (Test-Path node_modules)) { npm install --no-audit --no-fund }
npm run dist
if ($LASTEXITCODE -ne 0) { throw "Échec de la création de l'installateur" }
Pop-Location

Write-Host "`nTerminé. Installateur : $root\desktop\dist" -ForegroundColor Green
