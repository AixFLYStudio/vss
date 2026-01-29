<?php
// Mock Data for Demo Setup

// Base URL for relative linking
define('BASE_URL', './');

// Mock Settings
$settings = [
    'maintenance_mode' => 'off',
    'show_partners_section' => 'on',
    'show_news_section' => 'on',
    'show_roadmap_section' => 'on',
    'featured_jobs_limit' => 3,
    'show_featured_jobs_section' => 'on'
];

// Mock Announcements
$announcements = [
    [
        'id' => 1,
        'title' => 'নতুন আপডেট ২.০',
        'category' => 'আপডেট',
        'details' => 'আমরা আমাদের প্ল্যাটফর্মের নতুন সংস্করণ প্রকাশ করেছি। এতে অনেক নতুন বৈশিষ্ট্য যোগ করা হয়েছে।'
    ],
    [
        'id' => 2,
        'title' => 'উইথড্রল সিস্টেম আপডেট',
        'category' => 'নোটিশ',
        'details' => 'বিকাশ এবং নগদ উইথড্রল এখন আরও দ্রুত সম্পন্ন হবে।'
    ],
    [
      'id' => 3,
      'title' => 'বোনাস অফার',
      'category' => 'অফার',
      'details' => 'নতুন ব্যবহারকারীদের জন্য ১০% সাইন আপ বোনাস।'
    ],
    [
      'id' => 4,
      'title' => 'সার্ভার রক্ষণাবেক্ষণ',
      'category' => 'মেইন্টেনেন্স',
      'details' => 'আগামী শুক্রবার রাত ১২টা থেকে ৪টা পর্যন্ত সার্ভার রক্ষণাবেক্ষণ চলবে।'
    ]
];

// Mock Urgent Announcements
$urgent_announcements = [
    [
        'title' => 'বিকাশ পেমেন্ট গেটওয়ে সাময়িক বন্ধ আছে।'
    ],
    [
        'title' => 'নতুন জবের সুযোগ!'
    ]
];

// Mock Opportunities
$opportunities = [
    [
        'icon' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>',
        'title' => 'মাইক্রো জব',
        'description' => 'ছোট ছোট কাজ সম্পন্ন করে আয় করুন। যেমন: ইউটিউব সাবস্ক্রাইব, ফেসবুক লাইক, অ্যাপ ইনস্টল ইত্যাদি।'
    ],
    [
        'icon' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>',
        'title' => 'ফ্রিল্যান্সিং',
        'description' => 'আপনার দক্ষতা কাজে লাগিয়ে বড় প্রজেক্টে কাজ করুন। গ্রাফিক ডিজাইন, ওয়েব ডেভেলপমেন্ট, ডাটা এন্ট্রি ইত্যাদি।'
    ],
    [
        'icon' => '<svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
        'title' => 'রেফারেল প্রোগ্রাম',
        'description' => 'বন্ধুদের আমন্ত্রণ জানিয়ে আয় করুন। প্রতিটি সফল রেফারেলে আপনি পাবেন আকর্ষণীয় কমিশন।'
    ]
];

// Mock Partners
$partners = [
    [
        'name' => 'Partner 1',
        'logo' => 'assets/images/logo.png' // Utilizing existing logo as placeholder
    ],
    [
        'name' => 'Partner 2',
        'logo' => 'assets/images/logo.png'
    ],
    [
        'name' => 'Partner 3',
        'logo' => 'assets/images/logo.png'
    ]
];

// Mock Latest News
$latest_news = [
    [
        'id' => 101,
        'title' => 'কিভাবে আয় বাড়াবেন?'
    ],
    [
        'id' => 102,
        'title' => 'ফ্রিল্যান্সিং এর ভবিষ্যৎ'
    ],
    [
        'id' => 103,
        'title' => 'নিরাপদ লেনদেনের উপায়'
    ]
];

// Mock Archived News
$archived_news = [
    [
        'id' => 201,
        'title' => 'আমাদের যাত্রার শুরু'
    ],
    [
        'id' => 202,
        'title' => '২০২৫ সালের সেরা টিপস'
    ]
];

// Mock Roadmap
$roadmap_steps = [
    [
        'quarter' => 'Q1 2026',
        'status' => 'In Progress',
        'title' => 'মোবাইল অ্যাপ লঞ্চ',
        'description' => 'আইওএস এবং অ্যান্ড্রয়েডের জন্য আমাদের অফিসিয়াল অ্যাপ আসছে।'
    ],
    [
        'quarter' => 'Q2 2026',
        'status' => 'Planned',
        'title' => 'আন্তর্জাতিক পেমেন্ট',
        'description' => 'পেপ্যাল এবং ওয়াইজ পেমেন্ট গেটওয়ে ইন্টিগ্রেশন।'
    ],
    [
        'quarter' => 'Q4 2025',
        'status' => 'Completed',
        'title' => 'প্ল্যাটফর্ম আপগ্রেড',
        'description' => 'নতুন সিকিউরিটি ফিচার এবং ইউআই ইমপ্রুভমেন্ট।'
    ]
];

// Mock Featured Jobs
$featured_jobs = [
    [
        'id' => 1,
        'title' => 'YouTube Video Watch',
        'category' => 'YouTube',
        'reward_amount' => 0.0500,
        'thumbnail' => null
    ],
    [
        'id' => 2,
        'title' => 'Facebook Page Follow',
        'category' => 'Facebook',
        'reward_amount' => 0.0200,
        'thumbnail' => null
    ],
    [
        'id' => 3,
        'title' => 'Telegram Channel Join',
        'category' => 'Telegram',
        'reward_amount' => 0.0350,
        'thumbnail' => null
    ]
];

// Date Helper Class Mock
class DateHelper {
    public static function getGregorianDateInBangla() {
        return "আজ ২৯ জানুয়ারি ২০২৬";
    }
    public static function getBengaliCalendarDate() {
        return "আজ ১৫ মাঘ ১৪৩২";
    }
    public static function getHijriCalendarDateInBangla() {
        return "আজ ৯ শাবান ১৪৪৭";
    }
    public static function getCurrentTimeInBangla() {
        return "১২:০০ পিএম";
    }
}
