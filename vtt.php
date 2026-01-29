<?php
// demo web/vtt.php
require_once __DIR__ . '/mock_data.php';

require_once __DIR__ . '/partials/header.php';

$query = trim($_GET['query'] ?? '');
$search_type = null;
$transaction_details = null;
$wallet_details = null;
$error_message = '';

if (!empty($query)) {
    // Mock Logic
    if ($query === 'error') {
        $error_message = 'ডেমো ত্রুটি: এই কোডটি ভুল।';
    } elseif (strlen($query) > 20) {
        // Mock Transaction
        $search_type = 'transaction';
        $transaction_details = [
            'status' => 'completed',
            'created_at' => date('Y-m-d H:i:s'),
            'sent_amount' => 500.00,
            'coin_symbol' => 'USDT',
            'sender_address' => '0xSenderAddressMock123456...',
            'receiver_address' => '0xReceiverAddressMock7890...'
        ];
    } else {
        // Mock Wallet
        $search_type = 'wallet';
        $wallet_details = [
            'crypto_balances' => json_encode(['USDT' => 150.50, 'BTC' => 0.005]),
        ];
        $wallet_transactions = [
            [
                'type' => 'crypto_transfer',
                'created_at' => date('Y-m-d H:i:s', strtotime('-1 hour')),
                'amount' => 50.00,
                'coin_symbol' => 'USDT',
                'trx_hash' => '0xHash123...'
            ],
            [
                'type' => 'bonus',
                'created_at' => date('Y-m-d H:i:s', strtotime('-1 day')),
                'amount' => 10.00,
                'coin_symbol' => 'USDT',
                'trx_hash' => null
            ]
        ];
    }
}
?>

<main class="flex-grow bg-gray-100">
    <section class="py-12">
        <div class="px-4 sm:px-6 lg:px-8">
            <div class="max-w-5xl mx-auto">
                <div class="text-center mb-12">
                    <h1 class="text-3xl md:text-4xl font-bold text-aixfly-green">ব্লকচেইন এক্সপ্লোরার (Demo)</h1>
                    <p class="text-gray-600 mt-4">লেনদেন হ্যাশ বা ওয়ালেট ঠিকানা অনুসন্ধান করুন। (Any inputs > 20 chars = Transaction, else Wallet)</p>
                </div>

                <!-- Search Form -->
                <div class="bg-white p-6 rounded-xl shadow-lg border border-gray-200/80 mb-8">
                    <form action="<?php echo BASE_URL; ?>vtt.php" method="GET" class="flex flex-col sm:flex-row items-center gap-4">
                        <div class="flex-grow">
                            <input type="text" name="query" id="query" value="<?php echo htmlspecialchars($query); ?>" placeholder="লেনদেন হ্যাশ বা ওয়ালেট ঠিকানা লিখুন..." class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aixfly-green font-mono" required>
                        </div>
                        <button type="submit" class="px-8 py-3 bg-aixfly-green text-white font-semibold rounded-lg hover:bg-aixfly-green-dark transition shadow-sm">অনুসন্ধান</button>
                    </form>
                </div>

                <?php if ($error_message): ?>
                    <div class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
                        <p><?php echo $error_message; ?></p>
                    </div>
                <?php elseif ($search_type === 'transaction' && $transaction_details): ?>
                    <!-- Mock Transaction UI -->
                    <div class="bg-white rounded-xl shadow-lg border border-gray-200/80">
                         <div class="p-6 border-b flex items-center justify-between bg-gray-50/50">
                            <h2 class="text-lg font-bold">লেনদেনের বিবরণ</h2>
                            <span class="px-3 py-1 bg-green-100 text-green-800 rounded-full"><?php echo strtoupper($transaction_details['status']); ?></span>
                         </div>
                         <div class="p-6 space-y-4">
                             <div>
                                 <p class="text-gray-500 text-sm">Transaction Hash</p>
                                 <p class="font-mono text-sm break-all"><?php echo htmlspecialchars($query); ?></p>
                             </div>
                             <div class="flex justify-between">
                                 <div>
                                     <p class="text-gray-500 text-sm">Sender</p>
                                     <p class="font-mono"><?php echo $transaction_details['sender_address']; ?></p>
                                 </div>
                                 <div class="text-right">
                                     <p class="text-gray-500 text-sm">Receiver</p>
                                     <p class="font-mono"><?php echo $transaction_details['receiver_address']; ?></p>
                                 </div>
                             </div>
                             <div class="border-t pt-4 flex justify-between">
                                 <span>Amount:</span>
                                 <span class="font-bold text-xl"><?php echo $transaction_details['sent_amount'] . ' ' . $transaction_details['coin_symbol']; ?></span>
                             </div>
                         </div>
                    </div>

                <?php elseif ($search_type === 'wallet' && $wallet_details): ?>
                    <!-- Mock Wallet UI -->
                    <div class="bg-white rounded-xl shadow-lg border border-gray-200/80">
                        <div class="p-6 border-b bg-gray-50/50">
                            <h2 class="text-xl font-bold">ওয়ালেট বিবরণ</h2>
                            <p class="text-sm text-gray-500 font-mono"><?php echo htmlspecialchars($query); ?></p>
                        </div>
                         <div class="p-6">
                            <h3 class="font-semibold mb-4">ব্যালেন্স</h3>
                            <?php $balances = json_decode($wallet_details['crypto_balances'], true); ?>
                            <?php foreach ($balances as $coin => $amount): ?>
                            <div class="flex justify-between py-2 border-b">
                                <span><?php echo $coin; ?></span>
                                <span class="font-bold"><?php echo $amount; ?></span>
                            </div>
                            <?php endforeach; ?>
                         </div>
                         
                         <?php if (!empty($wallet_transactions)): ?>
                         <div class="p-6 border-t">
                             <h3 class="font-semibold mb-4">সাম্প্রতিক লেনদেন</h3>
                             <ul class="space-y-4">
                             <?php foreach ($wallet_transactions as $tx): ?>
                                 <li class="flex justify-between bg-gray-50 p-3 rounded">
                                     <div>
                                         <p class="font-bold"><?php echo ucfirst($tx['type']); ?></p>
                                         <p class="text-xs text-gray-500"><?php echo $tx['created_at']; ?></p>
                                     </div>
                                     <div class="text-right">
                                         <p class="font-bold"><?php echo $tx['amount'] . ' ' . $tx['coin_symbol']; ?></p>
                                     </div>
                                 </li>
                             <?php endforeach; ?>
                             </ul>
                         </div>
                         <?php endif; ?>
                    </div>
                <?php endif; ?>

            </div>
        </div>
    </section>
</main>

<?php require_once __DIR__ . '/partials/footer.php'; ?>
