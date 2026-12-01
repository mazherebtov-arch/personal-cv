Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'
$result = @{}
$family = [System.Drawing.FontFamily]::new('KaiTi')
foreach ($letter in @('学','中','文','习','茶','山','水','信','息','例','钱','进','步','汉','字','练','写','一','二','三','人','日','月','看','图','连','线','国','课','程','关','于','我','价','格')) {
    $shape = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $shape.AddString($letter, $family, 0, 100, [System.Drawing.PointF]::new(0,0), [System.Drawing.StringFormat]::GenericTypographic)
    $points = $shape.PathPoints
    $types = $shape.PathTypes
    $parts = [System.Collections.Generic.List[string]]::new()
    $i = 0
    while ($i -lt $points.Length) {
        $kind = $types[$i] -band 7
        $point = $points[$i]
        $x = $point.X.ToString('0.###', [cultureinfo]::InvariantCulture)
        $y = $point.Y.ToString('0.###', [cultureinfo]::InvariantCulture)
        if ($kind -eq 0) { $parts.Add("M$x $y") }
        elseif ($kind -eq 1) { $parts.Add("L$x $y") }
        elseif ($kind -eq 3) {
            $coords = @()
            for ($j = 0; $j -lt 3; $j++) {
                $coords += $points[$i+$j].X.ToString('0.###', [cultureinfo]::InvariantCulture)
                $coords += $points[$i+$j].Y.ToString('0.###', [cultureinfo]::InvariantCulture)
            }
            $parts.Add('C' + ($coords -join ' '))
            $i += 2
        }
        if (($types[$i] -band 128) -ne 0) { $parts.Add('Z') }
        $i++
    }
    $result[$letter] = $parts -join ' '
    $shape.Dispose()
}
$family.Dispose()
$dest = Join-Path $PSScriptRoot '..\assets\hanzi-paths.json'
$result | ConvertTo-Json | Set-Content -LiteralPath $dest -Encoding utf8
Write-Output 'Outlined scene and navigation glyphs from locally installed KaiTi.'
