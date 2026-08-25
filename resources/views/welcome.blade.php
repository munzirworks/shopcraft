<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>ShopCraft</title>
        <style>
            :root {
                --green-900: #14532d;
                --green-700: #15803d;
                --green-600: #16a34a;
                --green-400: #4ade80;
                --green-100: #dcfce7;
            }
            * {
                box-sizing: border-box;
            }
            body {
                margin: 0;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
                background: radial-gradient(circle at top left, var(--green-400), transparent 55%),
                    radial-gradient(circle at bottom right, var(--green-600), transparent 55%),
                    var(--green-900);
                color: #16241a;
            }
            .card {
                text-align: center;
                background: #ffffff;
                border-radius: 20px;
                padding: 3rem 3.5rem;
                box-shadow: 0 25px 60px rgba(0, 0, 0, 0.25);
                max-width: 420px;
            }
            .logo {
                width: 3rem;
                height: 3rem;
                margin: 0 auto 1.25rem;
                border-radius: 12px;
                background: linear-gradient(135deg, var(--green-600), var(--green-400));
                display: flex;
                align-items: center;
                justify-content: center;
                color: #fff;
                font-weight: 700;
                font-size: 1.25rem;
            }
            h1 {
                font-size: 2rem;
                margin: 0 0 0.5rem;
                color: var(--green-900);
            }
            p.tagline {
                margin: 0 0 2rem;
                color: #5c6f61;
                font-size: 0.95rem;
            }
            .actions {
                display: flex;
                gap: 0.75rem;
                justify-content: center;
            }
            .actions a {
                text-decoration: none;
                padding: 0.65rem 1.75rem;
                border-radius: 999px;
                font-size: 0.95rem;
                font-weight: 600;
                transition: transform 0.15s ease, box-shadow 0.15s ease;
            }
            .actions a:hover {
                transform: translateY(-1px);
            }
            .btn-primary {
                background: var(--green-600);
                color: #fff;
                box-shadow: 0 10px 20px rgba(22, 163, 74, 0.3);
            }
            .btn-secondary {
                background: var(--green-100);
                color: var(--green-700);
            }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="logo">SC</div>
            <h1>ShopCraft</h1>
            <p class="tagline">Admin panel for managing your product catalog</p>
            <div class="actions">
                <a class="btn-primary" href="http://localhost:5173/login">Login</a>
                <a class="btn-secondary" href="http://localhost:5173/register">Register</a>
            </div>
        </div>
    </body>
</html>
