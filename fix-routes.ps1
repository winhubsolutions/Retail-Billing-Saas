# Fix all placeholder route files with literal \n characters
$template = @"
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: 'Coming Soon' });
}
"@

$files = @(
    "src\app\api\catalog\categories\route.ts",
    "src\app\api\catalog\pricing\route.ts",
    "src\app\api\catalog\units\route.ts",
    "src\app\api\finance\cashbook\route.ts",
    "src\app\api\inventory\adjustments\route.ts",
    "src\app\api\inventory\alerts\route.ts",
    "src\app\api\inventory\transfers\route.ts",
    "src\app\api\purchases\payments\route.ts",
    "src\app\api\purchases\route.ts",
    "src\app\api\saas-admin\coupons\route.ts",
    "src\app\api\saas-admin\feature-flags\route.ts",
    "src\app\api\sales\credit-notes\route.ts",
    "src\app\api\sales\returns\route.ts"
)

foreach ($file in $files) {
    $fullPath = Join-Path $PSScriptRoot $file
    if (Test-Path $fullPath) {
        Set-Content -Path $fullPath -Value $template -NoNewline
        Write-Host "Fixed: $file"
    }
}

Write-Host "`nAll placeholder routes fixed!"
