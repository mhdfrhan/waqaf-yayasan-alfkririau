<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('program_categories', function (Blueprint $table) {
            $table->id();
            $table->string('code', 32)->unique();
            $table->string('slug', 64)->unique();
            $table->string('name', 120);
            $table->string('short_label', 64);
            $table->text('description');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('program_categories')->cascadeOnDelete();
            $table->string('code', 32)->unique();
            $table->string('slug', 160)->unique();
            $table->string('title', 200);
            $table->string('akad_type', 20)->index();
            $table->string('beneficiary_unit', 180);
            $table->text('summary');
            $table->json('story_paragraphs')->nullable();
            $table->json('usage_breakdown')->nullable();
            $table->longText('image_url');
            $table->string('image_alt', 200);
            $table->unsignedBigInteger('target_amount')->nullable();
            $table->unsignedBigInteger('collected_amount')->default(0);
            $table->unsignedInteger('donor_count')->default(0);
            $table->unsignedInteger('days_remaining')->nullable();
            $table->boolean('is_urgent')->default(false);
            $table->unsignedBigInteger('min_amount')->default(25000);
            $table->boolean('allow_custom_amount')->default(true);
            $table->string('status', 24)->default('active');
            $table->text('legal_note')->nullable();
            $table->timestamps();

            $table->index(['status', 'is_urgent']);
        });

        Schema::create('program_packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->constrained('programs')->cascadeOnDelete();
            $table->string('code', 48);
            $table->string('label', 140);
            $table->unsignedBigInteger('amount');
            $table->string('unit_label', 64)->default('paket');
            $table->string('description', 255)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('program_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->constrained('programs')->cascadeOnDelete();
            $table->string('code', 48);
            $table->string('published_at_label', 64);
            $table->string('title', 200);
            $table->text('summary');
            $table->timestamps();
        });

        Schema::create('donations', function (Blueprint $table) {
            $table->id();
            $table->string('public_code', 32)->unique();
            $table->string('invoice_no', 40)->unique();
            $table->foreignId('program_id')->nullable()->constrained('programs')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('program_slug', 160)->index();
            $table->string('program_title', 200);
            $table->string('akad_type', 20)->index();
            $table->string('donor_name', 140);
            $table->string('donor_phone', 32);
            $table->string('normalized_phone', 32)->index();
            $table->string('donor_email', 140)->nullable();
            $table->boolean('is_anonymous')->default(false);
            $table->string('on_behalf_of', 160)->nullable();
            $table->text('prayer')->nullable();
            $table->unsignedBigInteger('base_amount');
            $table->unsignedBigInteger('fee_amount')->default(0);
            $table->unsignedBigInteger('total_amount');
            $table->boolean('fee_covered_by_donor')->default(false);
            $table->string('payment_channel_code', 32);
            $table->text('payment_code');
            $table->string('status', 24)->default('pending')->index();
            $table->string('certificate_code', 64)->nullable()->unique();
            $table->string('source', 24)->default('web');
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('expires_at');
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index(['invoice_no', 'normalized_phone']);
            $table->index(['program_id', 'status']);
        });

        Schema::create('disbursements', function (Blueprint $table) {
            $table->id();
            $table->string('code', 48)->unique();
            $table->foreignId('program_id')->nullable()->constrained('programs')->nullOnDelete();
            $table->string('date_label', 64);
            $table->string('program_title', 200);
            $table->string('beneficiary_unit', 180);
            $table->string('akad_type', 20)->index();
            $table->unsignedBigInteger('amount');
            $table->text('usage_note');
            $table->string('document_code', 64)->unique();
            $table->boolean('is_public')->default(true);
            $table->timestamps();
        });

        Schema::create('disbursement_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('disbursement_id')->constrained('disbursements')->cascadeOnDelete();
            $table->string('code', 48);
            $table->longText('url');
            $table->string('caption', 255);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('code', 48)->unique();
            $table->longText('image_url');
            $table->string('image_alt', 255);
            $table->string('link_url', 255)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->string('code', 48)->unique();
            $table->string('category', 32)->index();
            $table->string('question', 255);
            $table->text('answer');
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('official_bank_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('code', 48)->unique();
            $table->string('bank_name', 120);
            $table->string('account_number', 64);
            $table->string('account_holder', 160);
            $table->string('fund_designation', 64);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 140);
            $table->string('phone', 32);
            $table->string('email', 140)->nullable();
            $table->string('topic', 120);
            $table->text('message');
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('handled_at')->nullable();
            $table->timestamps();
        });

        Schema::create('foundation_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 64)->unique();
            $table->json('value');
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('code', 48)->unique();
            $table->string('timestamp_label', 64);
            $table->string('actor', 140);
            $table->string('role', 64);
            $table->string('module', 80)->index();
            $table->text('action');
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('foundation_settings');
        Schema::dropIfExists('contact_messages');
        Schema::dropIfExists('official_bank_accounts');
        Schema::dropIfExists('faqs');
        Schema::dropIfExists('banners');
        Schema::dropIfExists('disbursement_proofs');
        Schema::dropIfExists('disbursements');
        Schema::dropIfExists('donations');
        Schema::dropIfExists('program_updates');
        Schema::dropIfExists('program_packages');
        Schema::dropIfExists('programs');
        Schema::dropIfExists('program_categories');
    }
};
