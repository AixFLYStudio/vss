<?php
// demo web/partials/header.php
// Requires mock_data.php to be included in the parent file first

// Use Mock Data directly
$gregorian_date_bn = DateHelper::getGregorianDateInBangla();
$bengali_calendar_date = DateHelper::getBengaliCalendarDate();
$hijri_calendar_date = DateHelper::getHijriCalendarDateInBangla();

// $urgent_announcements is already defined in mock_data.php

// --- Dynamic SEO Meta Tags for Branding ---
$page = basename($_SERVER['PHP_SELF']);
$page_title = 'AixFLY - আপনার উপার্জনের নতুন দিগন্ত (Demo)';
$meta_description = 'Demo Version of AixFLY.';
$og_image_url = BASE_URL . 'assets/images/aixfly_og_default.png'; 
$canonical_url = BASE_URL;

?>
<!DOCTYPE html>
<html lang="bn" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title><?php echo $page_title; ?></title>
    <meta name="description" content="<?php echo $meta_description; ?>">
    <link rel="canonical" href="<?php echo $canonical_url; ?>" />

    <!-- Favicon -->
    <link rel="apple-touch-icon" sizes="180x180" href="<?php echo BASE_URL; ?>assets/images/favicon/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="<?php echo BASE_URL; ?>assets/images/favicon/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="<?php echo BASE_URL; ?>assets/images/favicon/favicon-16x16.png">
    <link rel="manifest" href="<?php echo BASE_URL; ?>site.webmanifest">
    <meta name="msapplication-TileColor" content="#00b894">
    <meta name="theme-color" content="#ffffff">

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="<?php echo $canonical_url; ?>">
    <meta property="og:title" content="<?php echo $page_title; ?>">
    <meta property="og:description" content="<?php echo $meta_description; ?>">
    <meta property="og:image" content="<?php echo $og_image_url; ?>">
    <meta property="og:site_name" content="AixFLY">

    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap" rel="stylesheet">
    <!-- Using relative path for assets in demo -->
    <link rel="stylesheet" href="<?php echo BASE_URL; ?>assets/css/landingpage.css">
    <script src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js" defer></script>
</head>
<body class="bg-gray-100 text-gray-800">

    <div class="content-wrapper flex flex-col min-h-screen relative">
        <header x-data="{ mobileMenuOpen: false }" @keydown.escape.window="mobileMenuOpen = false" id="main-header" class="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-200/80 transition-all duration-300 ease-in-out">


            <nav class="container mx-auto px-6 py-4">
                <div class="flex items-center justify-between gap-6">
                    <!-- Logo & Time/Date Bar Group -->
                    <div class="flex items-center gap-6">
                        <!-- Logo -->
                        <div class="flex-shrink-0">
                            <a href="<?php echo BASE_URL; ?>" class="flex items-center space-x-2 group">
                                <svg class="h-8 w-8 text-aixfly-green transition-transform duration-300 ease-in-out group-hover:rotate-[-15deg]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M22 2L11 13"></path>
                                    <path d="M22 2L15 22L11 13L2 9L22 2z"></path>
                                </svg>
                                <span class="text-gray-800 font-extrabold text-2xl tracking-tight">Aix<span class="text-aixfly-green">FLY</span></span>
                            </a>
                        </div>
                        
                        <!-- Time and Date Bar for Mobile -->
                        <div class="flex lg:hidden flex-col text-xs text-left" x-data="{
                                time: 'Loading...',
                                init() { this.time = '12:00 PM'; }
                            }">
                            <div class="font-medium">সময়: <span x-text="time" class="font-semibold tabular-nums"></span></div>
                            <div class="relative h-4 w-48"><span><strong>ইংরেজি:</strong> <?php echo $gregorian_date_bn; ?></span></div>
                        </div>

                        <!-- Time and Date Bar -->
                        <div class="flex-col text-xs text-left hidden lg:flex">
                            <div class="font-medium">সময়: <span class="font-semibold tabular-nums"><?php echo DateHelper::getCurrentTimeInBangla(); ?></span></div>
                            <div class="relative h-4 w-64"><span><strong>ইংরেজি:</strong> <?php echo $gregorian_date_bn; ?></span></div>
                        </div>
                    </div>

                    <!-- Spacer to push nav to the right -->
                    <div class="flex-grow hidden lg:block"></div>

                    <!-- Desktop Navigation & Mobile Button -->
                    <div class="hidden lg:flex items-center space-x-2">
                        <!-- General Dropdown -->
                        <div class="relative group" x-data="{ open: false }" @mouseenter="open = true" @mouseleave="open = false">
                            <button class="flex items-center gap-2 px-4 py-2 rounded-full text-gray-700 font-medium transition-all duration-300 hover:bg-gray-100/80 hover:text-aixfly-red focus:outline-none group-hover:bg-white group-hover:shadow-md group-hover:text-aixfly-red group-hover:ring-1 group-hover:ring-gray-100">
                                <svg class="w-5 h-5 text-gray-500 group-hover:text-aixfly-red transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                                <span>সাধারণ</span>
                                <svg class="w-4 h-4 transition-transform duration-300 group-hover:rotate-45 text-gray-400 group-hover:text-aixfly-red" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                            </button>
                            
                            <!-- Dropdown Menu -->
                            <div x-show="open"
                                 class="absolute left-0 mt-4 w-72 bg-white/90 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-white/20 ring-1 ring-black/5 z-50 overflow-hidden transform origin-top-left" 
                                 style="display: none;">
                                
                                <div class="p-2 space-y-1">
                                    <a href="<?php echo BASE_URL; ?>" class="group flex items-center px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-transparent transition-all duration-300">
                                        <div class="mr-4 flex-shrink-0 w-10 h-10 rounded-full bg-blue-100/50 text-blue-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                                        </div>
                                        <div>
                                            <p class="font-bold text-gray-800 group-hover:text-blue-700 transition-colors">হোম</p>
                                        </div>
                                    </a>

                                    <a href="<?php echo BASE_URL; ?>#opportunities" class="group flex items-center px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-green-50 hover:to-transparent transition-all duration-300">
                                        <div class="mr-4 flex-shrink-0 w-10 h-10 rounded-full bg-green-100/50 text-green-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-green-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        </div>
                                        <div>
                                            <p class="font-bold text-gray-800 group-hover:text-green-700 transition-colors">উপার্জনের সুযোগ</p>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </div>

                        <!-- Tools Dropdown -->
                        <div class="relative group" x-data="{ open: false }" @mouseenter="open = true" @mouseleave="open = false">
                             <button class="flex items-center gap-2 px-4 py-2 rounded-full text-gray-700 font-medium transition-all duration-300 hover:bg-gray-100/80 hover:text-aixfly-red focus:outline-none group-hover:bg-white group-hover:shadow-md group-hover:text-aixfly-red group-hover:ring-1 group-hover:ring-gray-100">
                                <svg class="w-5 h-5 text-gray-500 group-hover:text-aixfly-red transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                <span>টুলস</span>
                                <svg class="w-4 h-4 transition-transform duration-300 group-hover:rotate-45 text-gray-400 group-hover:text-aixfly-red" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                            </button>
                             <div x-show="open" 
                                 class="absolute left-0 mt-4 w-72 bg-white/90 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-white/20 ring-1 ring-black/5 z-50 overflow-hidden transform origin-top-left" 
                                 style="display: none;">
                                
                                <div class="p-2 space-y-1">
                                    <a href="<?php echo BASE_URL; ?>vtt.php" class="group flex items-center px-4 py-3 rounded-xl hover:bg-gradient-to-r hover:from-indigo-50 hover:to-transparent transition-all duration-300">
                                        <div class="mr-4 flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100/50 text-indigo-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        </div>
                                        <div>
                                            <p class="font-bold text-gray-800 group-hover:text-indigo-700 transition-colors">লেনদেন যাচাই</p>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </div>

                         <!-- Segmented Login/Register Button -->
                        <div class="flex items-center rounded-full bg-aixfly-red font-semibold text-white shadow-md transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
                            <a href="#" class="px-5 py-2 hover:bg-aixfly-red-dark/80 rounded-l-full transition-colors duration-200">লগইন</a>
                            <span class="bg-white/30 h-5 w-px" aria-hidden="true"></span>
                            <a href="#" class="px-5 py-2 hover:bg-aixfly-red-dark/80 rounded-r-full transition-colors duration-200">রেজিস্টার</a>
                        </div>

                    </div>
                    <div class="lg:hidden">
                        <button @click="mobileMenuOpen = !mobileMenuOpen" class="text-aixfly-green focus:outline-none" :aria-expanded="mobileMenuOpen" aria-controls="mobile-menu">
                            <span class="sr-only">Open main menu</span>
                            <svg x-show="!mobileMenuOpen" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>
                            <svg x-show="mobileMenuOpen" style="display: none;" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                </div>
            </nav>
        </header>

        <?php if (!empty($urgent_announcements)): ?>
        <div class="bg-gray-800 text-white shadow-md overflow-hidden relative z-40">
            <div class="container mx-auto px-4 py-2 flex items-center announcement-container">
                <span class="font-bold bg-aixfly-red px-3 py-1 rounded-md text-sm flex-shrink-0">জরুরী ঘোষণা</span>
                <div class="ml-4 flex-grow relative overflow-hidden h-6">
                    <div class="announcement-scroller">
                        <?php foreach (array_merge($urgent_announcements, $urgent_announcements) as $index => $announcement): ?>
                            <span class="mx-6"><?php echo htmlspecialchars($announcement['title']); ?></span>
                            <span class="text-aixfly-red mx-2">&bull;</span>
                        <?php endforeach; ?>
                    </div>
                </div>
            </div>
        </div>
        <?php endif; ?>
