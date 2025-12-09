<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RegisterController;
use App\Http\Controllers\Api\SubjectController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:api')->get('/user', function (Request $request) {
    return $request->user();
});

Route::post('register', [RegisterController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);
Route::post('logout', [AuthController::class,'logout'])->name('logout');
Route::get('subject', [SubjectController::class,'index'])->name('subject.index');

// User subject routes
Route::middleware('auth:api')->group(function () {
    Route::get('user/subjects', [SubjectController::class, 'userSubjects'])->name('user.subjects');
    Route::post('subject/{id}/enroll', [SubjectController::class, 'enroll'])->name('subject.enroll');
    Route::delete('subject/{id}/unenroll', [SubjectController::class, 'unenroll'])->name('subject.unenroll');
    Route::put('profile', [AuthController::class, 'updateProfile'])->name('profile.update');
});