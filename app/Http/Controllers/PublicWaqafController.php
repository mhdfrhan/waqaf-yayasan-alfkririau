<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Models\Donation;
use App\Models\Program;
use App\Services\WaqafPresenter;
use App\Support\InputSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicWaqafController extends Controller
{
    public function __construct(
        protected WaqafPresenter $presenter,
    ) {}

    public function home(): Response
    {
        return Inertia::render('public/home', [
            'banners' => $this->presenter->banners(),
            'categories' => $this->presenter->categories(),
            'programs' => Program::with(['category', 'packages'])
                ->orderByDesc('is_urgent')
                ->orderBy('id')
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programSummary($p))
                ->all(),
            'ledger' => $this->presenter->transparencyLedger(),
            'recentDonors' => $this->presenter->recentTickerDonors(10),
        ]);
    }

    public function programIndex(Request $request): Response
    {
        return Inertia::render('public/programs/index', [
            'categories' => $this->presenter->categories(),
            'programs' => Program::with(['category', 'packages'])
                ->orderByDesc('is_urgent')
                ->orderBy('id')
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programSummary($p))
                ->all(),
        ]);
    }

    public function programShow(string $slug): Response
    {
        $cleanSlug = InputSanitizer::cleanText($slug, 160);
        $program = Program::with(['category', 'packages', 'updates'])
            ->where('slug', $cleanSlug)
            ->first();

        if (! $program) {
            return Inertia::render('public/programs/show', [
                'slug' => $cleanSlug,
            ]);
        }

        return Inertia::render('public/programs/show', [
            'program' => $this->presenter->programDetail($program),
            'relatedPrograms' => Program::with(['category', 'packages'])
                ->where('id', '!=', $program->id)
                ->limit(3)
                ->get()
                ->map(fn (Program $p): array => $this->presenter->programSummary($p))
                ->all(),
        ]);
    }

    public function activity(): Response
    {
        return Inertia::render('public/activity', [
            'receipts' => Donation::latest('id')
                ->limit(100)
                ->get()
                ->map(fn (Donation $d): array => $this->presenter->donationReceipt($d))
                ->all(),
        ]);
    }

    public function transparency(): Response
    {
        return Inertia::render('public/transparency', [
            'ledger' => $this->presenter->transparencyLedger(),
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('public/about');
    }

    public function contact(): Response
    {
        return Inertia::render('public/contact');
    }

    public function storeContact(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:140'],
            'phone' => ['required', 'string', 'min:8', 'max:32'],
            'email' => ['nullable', 'email', 'max:140'],
            'topic' => ['required', 'string', 'max:120'],
            'message' => ['required', 'string', 'min:10', 'max:1000'],
        ]);

        ContactMessage::query()->create([
            'name' => InputSanitizer::cleanText($validated['name'], 140),
            'phone' => InputSanitizer::cleanText($validated['phone'], 32),
            'email' => isset($validated['email']) && is_string($validated['email']) && $validated['email'] !== ''
                ? InputSanitizer::cleanText($validated['email'], 140)
                : null,
            'topic' => InputSanitizer::cleanText($validated['topic'], 120),
            'message' => InputSanitizer::cleanText($validated['message'], 1000),
            'ip_address' => $request->ip(),
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Pesan berhasil dikirim.',
            ], 201);
        }

        return back();
    }

    public function faq(): Response
    {
        return Inertia::render('public/faq', [
            'faqs' => $this->presenter->faqs(),
        ]);
    }

    public function terms(): Response
    {
        return Inertia::render('public/terms');
    }

    public function privacy(): Response
    {
        return Inertia::render('public/privacy');
    }

    public function onboarding(): Response
    {
        return Inertia::render('public/onboarding');
    }
}
