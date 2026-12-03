# Run from repository root on Windows with Docker Desktop and Node.js 22.
$ErrorActionPreference = "Stop"
function Invoke-Checked {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed (exit $LASTEXITCODE)." }
}
if (-not (Test-Path "prisma/schema.prisma")) { throw "Run from the repository root." }
Get-Command docker, node, npm.cmd -ErrorAction Stop | Out-Null
$container = "p05-test-" + [guid]::NewGuid().ToString("N")
$password = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
$oldDb = $env:DATABASE_URL
$oldTest = $env:INVENTORY_TEST_DATABASE_URL
$oldToken = $env:INVENTORY_WRITE_TOKEN
$created = $false
try {
    Invoke-Checked docker @("run","-d","--rm","--name",$container,"-e","POSTGRES_USER=inventory_test","-e","POSTGRES_PASSWORD=$password","-e","POSTGRES_DB=inventory_test","-p","127.0.0.1::5432","postgres:17")
    $created = $true
    $binding = (& docker port $container 5432/tcp | Select-Object -First 1)
    if ($LASTEXITCODE -ne 0 -or $binding -notmatch '^127\.0\.0\.1:(\d+)$') { throw "Expected local-only Docker port." }
    $port = $Matches[1]
    $env:DATABASE_URL = "postgresql://inventory_test:${password}@127.0.0.1:${port}/inventory_test"
    $env:INVENTORY_TEST_DATABASE_URL = $env:DATABASE_URL
    Remove-Item Env:INVENTORY_WRITE_TOKEN -ErrorAction SilentlyContinue
    $ready = $false
    for ($i=0; $i -lt 30; $i++) {
        & docker exec $container pg_isready -U inventory_test -d inventory_test | Out-Null
        if ($LASTEXITCODE -eq 0) { $ready = $true; break }
        Start-Sleep -Seconds 2
    }
    if (-not $ready) { throw "PostgreSQL did not become ready." }
    if (Test-Path "package-lock.json") { Invoke-Checked npm.cmd @("ci","--no-audit","--no-fund") }
    else { Invoke-Checked npm.cmd @("install","--no-audit","--no-fund") }
    Invoke-Checked npm.cmd @("run","db:validate")
    Invoke-Checked npm.cmd @("run","db:deploy")
    Invoke-Checked npm.cmd @("run","build")
    Invoke-Checked node @("--test","test/validation.test.cjs","test/demo-fixture.test.cjs","test/inventory.integration.test.cjs")
    Invoke-Checked node @("--check","public/app.js")
    Write-Host "P05 integration and unit tests finished successfully."
} finally {
    if ($created) { & docker rm -f $container | Out-Null }
    $env:DATABASE_URL = $oldDb
    $env:INVENTORY_TEST_DATABASE_URL = $oldTest
    $env:INVENTORY_WRITE_TOKEN = $oldToken
}
