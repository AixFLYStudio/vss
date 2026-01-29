<?php
// demo web/index.php
require_once __DIR__ . '/mock_data.php';

// Mock Contact Form Logic
$message_sent = false;
$form_error = false;

if ($_SERVER["REQUEST_METHOD"] == "POST" && isset($_POST['submit_contact'])) {
    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $subject = trim($_POST['subject'] ?? '');
    $message = trim($_POST['message'] ?? '');

    if (!empty($name) && filter_var($email, FILTER_VALIDATE_EMAIL) && !empty($subject) && !empty($message)) {
        // Mock success
        $message_sent = true;
    } else {
        $form_error = true;
    }
}

// Variables are already populated by mock_data.php
// $opportunities, $latest_news, $archived_news, $roadmap_steps, $partners, $featured_jobs

require_once __DIR__ . '/partials/header.php';
?>

<style>
.parallax-waves > use {
    animation: move-forever 25s cubic-bezier(.55,.5,.45,.5) infinite;
}
.parallax-waves > use:nth-child(1) {
    animation-delay: -2s;
    animation-duration: 7s;
}
</style>

<main class="flex-grow">
    <!-- Hero Section -->
    <section id="home" class="relative bg-aixfly-green text-white overflow-hidden">
        <div class="container mx-auto px-6 py-10 md:py-24 flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
             <!-- Left Column: Text Content with animated words -->
            <div class="text-center lg:text-left lg:w-3/5"
            x-data='{
            words: ["স্বাধীনতা", "আয়", "সুযোগ"], // Freedom, Income, Opportunity
            currentIndex: 0,
            init() {
            setInterval(() => {
            this.currentIndex = (this.currentIndex + 1) % this.words.length;
            }, 2500); // Change word every 2.5 seconds
            }
            }' x-init="init()">
            
            <div class="relative mb-4 h-20">
            <template x-for="(word, index) in words" :key="index">
            <h1 x-show="currentIndex === index"
            x-transition:enter="transition ease-out duration-500"
            x-transition:enter-start="opacity-0 -translate-y-4"
            x-transition:enter-end="opacity-100 translate-y-0"
            x-transition:leave="transition ease-in duration-500"
            x-transition:leave-start="opacity-100 translate-y-0"
            x-transition:leave-end="opacity-0 translate-y-4"
            class="absolute inset-0 w-full text-4xl md:text-6xl font-bold"
            x-text="word">
            </h1>
            </template>
            </div>
            
            <h2 class="text-3xl md:text-4xl font-semibold mb-2 animate-fade-in-up" style="animation-delay: 0.4s;">
            আপনার উপার্জনের নতুন দিগন্ত 
            <span class="inline-flex items-center gap-x-1.5">
            <svg class="h-8 w-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"></path><path d="M22 2L15 22L11 13L2 9L22 2z"></path></svg>
            <span class="font-extrabold tracking-tight">Aix<span class="font-bold text-white/80">FLY</span></span>
            </span>-এ
            </h2>
            <p class="text-lg md:text-xl max-w-3xl mx-auto lg:mx-0 mb-8 opacity-90 animate-fade-in-up" style="animation-delay: 0.6s;">
            শিক্ষা থেকে এয়ারড্রপ, মাইক্রো জব থেকে ফুল-টাইম কাজ, সামাজিক কাজ –
            <span class="inline-flex items-center gap-x-1">
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"></path><path d="M22 2L15 22L11 13L2 9L22 2z"></path></svg>
            <span class="font-semibold tracking-tight">Aix<span class="font-bold text-white/80">FLY</span></span>
            </span>-এ আপনার জন্য আছে সব ধরনের উপার্জনের সুযোগ। (ডেমো সংস্করণ)
            </p>
            <a href="<?php echo BASE_URL; ?>#opportunities" class="bg-aixfly-red text-white font-bold py-3 px-8 rounded-full text-lg hover:bg-aixfly-red-dark transition duration-300 transform hover:scale-105 shadow-lg animate-fade-in-up" style="animation-delay: 0.8s;">
            উপার্জন শুরু করুন
            </a>
            </div>

             <!-- Right Column: Static Image or Simple Animation for Demo -->
             <div class="lg:w-2/5 w-full flex justify-center items-center relative mt-12 lg:mt-0">
                 <!-- Placeholder for 3D element or just a nice graphic -->
                 <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
                     <p class="text-center font-bold text-xl mb-4">Worker Dashboard Preview</p>
                     <div class="space-y-4">
                         <div class="bg-white/90 text-gray-800 p-4 rounded-lg shadow">
                             <div class="flex justify-between">
                                 <span>মোট আয়</span>
                                 <span class="font-bold text-green-600">$450.50</span>
                             </div>
                         </div>
                         <div class="bg-white/90 text-gray-800 p-4 rounded-lg shadow">
                             <div class="flex justify-between">
                                 <span>বর্তমান কাজ</span>
                                 <span class="font-bold text-blue-600">5 Active</span>
                             </div>
                         </div>
                     </div>
                 </div>
             </div>
        </div>
    </section>

    <!-- Partners Section -->
    <?php if (($settings['show_partners_section'] ?? 'on') === 'on'): ?>
    <section id="partners" class="py-20 bg-gray-50">
        <div class="container mx-auto px-6">
            <h2 class="text-3xl md:text-4xl font-bold text-center mb-4 text-aixfly-green">আমাদের গ্লোবাল পার্টনার</h2>
            <div class="flex justify-center gap-8 mt-8 flex-wrap">
                <?php foreach ($partners as $partner): ?>
                <div class="bg-white p-4 rounded shadow">
                    <span class="font-bold text-gray-600"><?php echo htmlspecialchars($partner['name']); ?></span>
                </div>
                <?php endforeach; ?>
            </div>
        </div>
    </section>
    <?php endif; ?>

    <!-- Announcements Section -->
    <section id="announcements" class="py-20 bg-white">
        <div class="container mx-auto px-6">
            <h2 class="text-3xl md:text-4xl font-bold text-center mb-12 text-aixfly-green">সর্বশেষ ঘোষণা</h2>
            <div class="max-w-4xl mx-auto space-y-4">
                 <?php foreach (array_slice($announcements, 0, 4) as $announcement): ?>
                 <div class="bg-white rounded-lg shadow p-6 border-l-4 border-aixfly-green">
                     <h3 class="font-bold text-lg"><?php echo htmlspecialchars($announcement['title']); ?></h3>
                     <span class="text-xs bg-gray-200 px-2 py-1 rounded text-gray-600"><?php echo htmlspecialchars($announcement['category']); ?></span>
                     <p class="mt-2 text-gray-600"><?php echo htmlspecialchars($announcement['details']); ?></p>
                 </div>
                 <?php endforeach; ?>
            </div>
        </div>
    </section>

    <!-- Opportunities Section -->
    <section id="opportunities" class="py-20 bg-gray-50">
        <div class="container mx-auto px-6 text-center">
             <h2 class="text-3xl md:text-4xl font-bold mb-12">উপার্জনের সুযোগ</h2>
             <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                 <?php foreach ($opportunities as $opportunity): ?>
                 <div class="bg-white p-8 rounded-xl shadow hover:shadow-lg transition">
                     <div class="text-aixfly-green mb-4 flex justify-center"><?php echo $opportunity['icon']; ?></div>
                     <h3 class="text-xl font-semibold mb-2"><?php echo htmlspecialchars($opportunity['title']); ?></h3>
                     <p class="text-gray-500"><?php echo htmlspecialchars($opportunity['description']); ?></p>
                 </div>
                 <?php endforeach; ?>
             </div>
        </div>
    </section>

    <!-- Featured Jobs Section -->
    <section class="py-20 bg-white">
        <div class="container mx-auto px-6">
             <h2 class="text-3xl md:text-4xl font-bold text-center mb-12 text-aixfly-green">ফিচার্ড জবসমূহ</h2>
             <div class="max-w-4xl mx-auto space-y-4">
                 <?php foreach ($featured_jobs as $job): ?>
                 <div class="flex items-center justify-between bg-white p-4 rounded-lg shadow border border-gray-100">
                     <div class="flex items-center gap-4">
                        <div class="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500">
                            <?php echo substr($job['category'], 0, 1); ?>
                        </div>
                        <div>
                            <h4 class="font-bold text-gray-800"><?php echo htmlspecialchars($job['title']); ?></h4>
                            <span class="text-xs text-gray-500"><?php echo htmlspecialchars($job['category']); ?></span>
                        </div>
                     </div>
                     <div class="text-right">
                         <p class="font-bold text-green-600">$<?php echo number_format($job['reward_amount'], 4); ?></p>
                         <button class="text-xs bg-aixfly-green text-white px-3 py-1 rounded mt-1">আবেদন করুন</button>
                     </div>
                 </div>
                 <?php endforeach; ?>
             </div>
        </div>
    </section>

</main>

<?php require_once __DIR__ . '/partials/footer.php'; ?>
