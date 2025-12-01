<?php

namespace App\Http\Controllers\Api;
use App\Http\Controllers\Api\BaseController as BaseController;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SubjectController extends BaseController
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index()
    {
        $subject = Subject::all();

        return $this->sendResponse($subject, 'Success to get data for all subjects');
    }

    /**
     * Display a listing of subjects for the authenticated user.
     *
     * @return \Illuminate\Http\Response
     */
    public function userSubjects()
    {
        $user = Auth::user();
        $subjects = $user->subjects;

        return $this->sendResponse($subjects, 'Success to get data for user subjects');
    }

    /**
     * Enroll the authenticated user in a subject.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function enroll(Request $request, $id)
    {
        $user = Auth::user();
        
        // Check if user is already enrolled
        if ($user->subjects()->where('subject_id', $id)->exists()) {
            return $this->sendError('User is already enrolled in this subject.');
        }
        
        // Enroll user in subject
        $user->subjects()->attach($id);
        
        $subject = Subject::find($id);
        
        return $this->sendResponse($subject, 'Successfully enrolled in subject');
    }

    /**
     * Unenroll the authenticated user from a subject.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function unenroll($id)
    {
        $user = Auth::user();
        
        // Check if user is enrolled
        if (!$user->subjects()->where('subject_id', $id)->exists()) {
            return $this->sendError('User is not enrolled in this subject.');
        }
        
        // Unenroll user from subject
        $user->subjects()->detach($id);
        
        $subject = Subject::find($id);
        
        return $this->sendResponse($subject, 'Successfully unenrolled from subject');
    }
}