# Update footers across all HTML files
$files = Get-ChildItem -Path 'D:/7Z-Magic/7Z-Magic Website' -Recurse -Include *.html
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    # Replace Academy section
    $newAcademy = '<nav class="z7-footer__links z7-footer__academy" aria-label="Academy"><span class="z7-footer__label">7Z NEXUS</span><a href="https://nexus.7z-magic.com/" target="_blank" rel="noopener">7Z Nexus Hub</a><a href="/marketplace/">All Masterclasses</a></nav>'
    $content = $content -replace '(?s)<nav class="z7-footer__links z7-footer__academy".*?</nav>', $newAcademy
    # Replace Portals Student link
    $newPortals = '<a href="https://nexus.7z-magic.com/student-access" target="_blank" rel="noopener">Nexus Student Access</a>'
    $content = $content -replace '<a href="https://majara\.7z-magic\.com"[^>]*>Majara Student Portal</a>', $newPortals
    Set-Content -Path $file.FullName -Value $content -Encoding UTF8
    Write-Host "Updated $($file.FullName)"
}
