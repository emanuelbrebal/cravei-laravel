<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\NoIndex;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // Atrás do proxy do provedor: sem isso as URLs saem em http (conteúdo misto).
        $middleware->trustProxies(at: '*');
        $middleware->web(append: [HandleInertiaRequests::class, NoIndex::class]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Pelo Inertia, o limite de tentativas vira erro no formulário, e não a página 429 em inglês.
        $exceptions->render(fn (ThrottleRequestsException $e, Request $request) => $request->header('X-Inertia') && $request->is('login', 'registro')
            ? back()->withErrors(['email' => __('auth.throttle', ['seconds' => $e->getHeaders()['Retry-After'] ?? 60])])
            : null);
    })->create();
