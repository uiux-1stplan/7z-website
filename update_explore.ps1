# Update Explore footer across all HTML files
$files = Get-ChildItem -Path 'D:/7Z-Magic/7Z-Magic Website' -Recurse -Include *.html
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    # New Explore block
    $newExplore = '<nav class="z7-footer__links" aria-label="Explore"><span class="z7-footer__label">Explore</span><a href="/services/">Services</a><a href="/websites/">Website Design</a><a href="/about/">About Us</a><a href="/founders/">Founders</a><a href="/partners/">Partners</a><a href="/contact/">Contact Us</a><a href="https://nexus.7z-magic.com/">Marketplace</a><a href="/talent-partnership">Talent Partnership</a></nav>'
    # Replace the existing Explore nav (non-greedy up to closing </nav>)
    $pattern = '(?s)<nav class="z7-footer__links"[^>]*?aria-label="Explore".*?</nav>'
    $content = [regex]::Replace($content, $pattern, $newExplore)
    Set-Content -Path $file.FullName -Value $content -Encoding UTF8
    Write-Host "Updated Explore in $($file.FullName)"
}
