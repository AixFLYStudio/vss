document.addEventListener('DOMContentLoaded', () => {
    const chatWidget = document.getElementById('chat-widget');
    if (!chatWidget) return; // If widget is not rendered, do nothing.

    const chatWidgetButton = document.getElementById('chat-widget-button');
    const chatWindow = document.getElementById('chat-window');
    const chatHeader = document.querySelector('#chat-window .chat-header');
    const chatViewContainer = document.getElementById('chat-view-container');
    let typingTimer;
    const notificationSound = new Audio(`${BASE_URL}assets/audio/notification.mp3`);
    const isGuestChatEnabled = chatWidget.dataset.guestChatEnabled === 'true';

    const isLoggedIn = document.body.dataset.isLoggedIn === 'true';

    let state = {
        view: 'loading', // loading, welcome, initial_form, current_chat, chat_ended, history_view
        conversationId: localStorage.getItem('chatConversationId'),
        guestSessionId: localStorage.getItem('chatGuestSessionId'),
        lastMessageId: 0,
        isPolling: false,
        pollingInterval: null,
        chatStatus: 'new', // new, pending, open, closed
        allowFileUpload: false,
        voiceMemoBlob: null,
        voiceMemoUrl: null,
        allowVoiceUpload: false,
        isRecording: false,
        adminName: null,
        messages: [],
        history: [],
        viewingHistoryId: null
    };

    // --- State Changers & Actions ---
    const setState = (newState) => {
        const oldView = state.view;
        const oldVoiceMemoUrl = state.voiceMemoUrl;

        Object.assign(state, newState);

        // If the main view has changed, or if we are in a chat view and its state changes,
        // or if a voice memo preview is added/removed, we need a full re-render of the chat UI.
        if (state.view !== oldView || state.voiceMemoUrl !== oldVoiceMemoUrl || state.view === 'current_chat' || state.view === 'chat_ended') {
            render();
        }
    };

    const startPolling = () => {
        if (state.isPolling) return;
        state.isPolling = true;
        fetchMessages(); // Initial fetch
        state.pollingInterval = setInterval(fetchMessages, 5000);
    };

    const stopPolling = () => {
        if (!state.isPolling) return;
        clearInterval(state.pollingInterval);
        state.isPolling = false;
        state.pollingInterval = null;
    };

    const fetchMessages = async () => {
        if (!state.conversationId) return;

        try {
            // Add a cache-busting parameter to the URL
            const response = await fetch(`${BASE_URL}ajax?action=get_chat_messages&conversation_id=${state.conversationId}&last_message_id=${state.lastMessageId}&_=${new Date().getTime()}`);
            const data = await response.json();

            if (!data.success && data.chat_closed) {
                stopPolling();
                state.messages.push({ sender_type: 'system', message: data.message || 'This chat session has ended.' });
                setState({ view: 'chat_ended' });
                return;
            }

            if (data.success && data.chat_status) {
                // If status changes from a pending state to open, clear any waiting messages.
                const wasPending = state.chatStatus === 'pending' || state.chatStatus === 'pending_agent_acceptance';
                if (wasPending && data.chat_status === 'open') {
                    state.messages = [];
                }
                // Update state with status from server. This will trigger a re-render.
                if (state.chatStatus !== data.chat_status || state.adminName !== data.admin_name || state.allowFileUpload !== data.allow_file_upload || state.allowVoiceUpload !== data.allow_voice_upload) {
                    setState({ 
                        chatStatus: data.chat_status, 
                        adminName: data.admin_name || null, 
                        allowFileUpload: data.allow_file_upload || false,
                        allowVoiceUpload: data.allow_voice_upload || false
                    });
                }
            }

            if (data.success) {
                if (data.messages.length > 0) {
                    if (!chatWindow.classList.contains('open') && data.has_unread_admin) {
                        toggleChatWindow();
                    }
                    const hasNewAdminMessage = data.messages.some(m => m.sender_type === 'admin');
                    if (hasNewAdminMessage) {
                        notificationSound.play().catch(e => console.error("Audio play failed:", e));
                    }

                    // Prevent adding duplicate messages from polling
                    const existingMessageIds = new Set(state.messages.map(m => m.id));
                    const newMessages = data.messages.filter(m => !existingMessageIds.has(m.id));

                    if (newMessages.length > 0) {
                        newMessages.forEach(msg => {
                            state.messages.push(msg);
                            appendMessage(msg); // Append new message to the DOM
                        });
                        state.lastMessageId = newMessages[newMessages.length - 1].id;
                    }
                }

                if (state.view === 'current_chat') {
                    const typingIndicator = document.getElementById('admin-typing-indicator');
                    if (typingIndicator) {
                        const shouldShowTyping = data.admin_is_typing;
                        typingIndicator.style.display = shouldShowTyping ? 'flex' : 'none';
                        if (shouldShowTyping) {
                            const chatBody = chatViewContainer.querySelector('.chat-body');
                            if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        }
    };

    const startNewConversation = async (formData) => {
        try {
            const response = await fetch(`${BASE_URL}ajax`, { method: 'POST', body: formData });
            const data = await response.json();
            if (data.success) {
                localStorage.setItem('chatConversationId', data.conversation_id);
                if (data.guest_session_id) localStorage.setItem('chatGuestSessionId', data.guest_session_id);
                setState({
                    view: 'current_chat',
                    chatStatus: 'pending',
                    conversationId: data.conversation_id,
                    guestSessionId: data.guest_session_id || state.guestSessionId,
                    messages: [],
                    lastMessageId: 0,
                });
                startPolling();
            } else {
                showChatAlert(data.message || 'Could not start chat.', 'error');
            }
        } catch (error) {
            console.error('Error starting chat:', error);
        }
    };

    const startNewChatFlow = () => {
        stopPolling();
        localStorage.removeItem('chatConversationId');
        // Go directly to the form that asks for a subject.
        setState({
            view: 'initial_form',
            conversationId: null,
            lastMessageId: 0,
            messages: [],
            chatStatus: 'new'
        });
    };

    // --- View Renderers ---
    const renderHeader = (title, buttons = []) => {
        chatHeader.innerHTML = ''; // Clear previous content

        // Left side: Logo and Title
        const leftContainer = document.createElement('div');
        leftContainer.className = 'flex items-center gap-3';
        leftContainer.innerHTML = `
            <a href="${BASE_URL}" class="flex-shrink-0" title="AixFLY Homepage">
                <svg class="h-7 w-7 text-white" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 2L11 13"></path>
                    <path d="M22 2L15 22L11 13L2 9L22 2z"></path>
                </svg>
            </a>
            <h3>${title}</h3>
        `;
        chatHeader.appendChild(leftContainer);

        // Right side: Buttons
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'flex items-center gap-3';

        buttons.forEach(btn => {
            const btnEl = document.createElement('button');
            btnEl.textContent = btn.text;
            btnEl.title = btn.title || btn.text;
            btnEl.className = btn.isIcon ? 'close-chat' : 'header-button';
            btnEl.onclick = btn.onClick;
            buttonContainer.appendChild(btnEl);
        });
        chatHeader.appendChild(buttonContainer);
    };

    const renderInitialForm = () => {
        renderHeader('Live Support', [{ text: '×', title: 'Hide Chat', isIcon: true, onClick: toggleChatWindow }]);
        
        if (!isLoggedIn && !isGuestChatEnabled) {
            chatViewContainer.innerHTML = `
                <div class="p-8 text-center">
                    <p class="text-gray-600">Guest chat is currently disabled. Please <a href="${BASE_URL}login" class="text-aixfly-green font-semibold hover:underline">log in</a> to start a chat.</p>
                </div>
            `;
            return;
        }

        const guestFields = !isLoggedIn ? `
            <div class="form-group"><label for="chat-guest-name">Name</label><input type="text" id="chat-guest-name" name="guest_name" required></div>
            <div class="form-group"><label for="chat-guest-email">Email</label><input type="email" id="chat-guest-email" name="guest_email" required></div>
        ` : '';

        chatViewContainer.innerHTML = `
            <div class="p-6">
                <p class="text-center text-gray-600 mb-4">Please provide a subject for your chat to begin.</p>
                <form id="chat-initial-form" class="space-y-4">
                    ${guestFields}
                    <div class="form-group">
                        <label for="chat-subject">Subject</label>
                        <input type="text" id="chat-subject" name="subject" placeholder="e.g., Problem with my payment" required>
                    </div>
                    <button type="submit">Start Chat</button>
                </form>
            </div>`;
        document.getElementById('chat-initial-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            formData.append('action', 'start_chat');
            startNewConversation(formData);
        });
    };

    const renderWelcomePage = async () => {
        const hasActiveChat = !!state.conversationId;
        const buttonText = hasActiveChat ? 'Continue Chat' : 'Start New Chat';

        renderHeader('Welcome to Support', [
            { text: '×', title: 'Hide Chat', isIcon: true, onClick: toggleChatWindow }
        ]);
        chatViewContainer.innerHTML = `
            <div class="p-6 text-center bg-white">
                <div class="flex justify-center mb-4">
                    <div class="p-3 bg-green-100 rounded-full">
                        <svg class="h-8 w-8 text-aixfly-green" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                </div>
                <h2 class="text-xl font-bold text-gray-800">How can we help?</h2>
                <p class="text-gray-600 mt-2 mb-6">
                    ${hasActiveChat 
                        ? 'You have an active conversation. Continue chatting or start a new one.' 
                        : 'Start a new chat with our support team or review your past conversations.'
                    }
                </p>
                <button id="start-new-chat-btn" class="bg-aixfly-green text-white font-bold py-2 px-6 rounded-lg hover:bg-aixfly-green-dark transition">${buttonText}</button>
            </div>
            <div class="flex-grow overflow-y-auto">
                <div class="p-4 border-b bg-gray-50"><h3 class="font-semibold text-gray-700 text-center">Recent History</h3></div>
                <div id="history-list-container" class="text-center text-gray-500 p-4">Loading history...</div>
            </div>
        `;

        document.getElementById('start-new-chat-btn').addEventListener('click', () => {
            if (hasActiveChat) {
                setState({ view: 'current_chat' }); // This will trigger a re-render and polling will update status
            } else {
                startNewChatFlow();
            }
        });

        const historyContainer = document.getElementById('history-list-container');
        const response = await fetch(`${BASE_URL}ajax?action=get_chat_history`);
        const data = await response.json();

        if (data.success && data.history.length > 0) {
            state.history = data.history;
            const historyHTML = state.history.map(h => `
                <div class="history-item" data-id="${h.id}">
                    <p class="history-date">Ended: ${new Date(h.updated_at).toLocaleString()}</p>
                    <p class="history-excerpt">${escapeHTML(h.last_message || '...')}</p>
                </div>`).join('');
            historyContainer.innerHTML = `<div class="chat-history-list text-left">${historyHTML}</div>`;
            historyContainer.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', () => viewHistoryItem(item.dataset.id));
            });
        } else {
            historyContainer.innerHTML = 'No past conversations found.';
        }
    };

    const appendMessage = (msg) => {
        const chatBody = chatViewContainer.querySelector('.chat-body');
        if (!chatBody) return;

        const wrapper = document.createElement('div');
        wrapper.className = `chat-message-wrapper ${msg.sender_type}-wrapper`;

        const messageEl = document.createElement('div');
        messageEl.className = `chat-message ${msg.sender_type}`;

        const time = msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
        let messageContentHTML = '';

        const isImage = (name) => /\.(jpe?g|png|gif|webp)$/i.test(name);
        const isVideo = (name) => /\.(mp4)$/i.test(name);
        const isAudio = (name) => /\.(mp3|wav|ogg|m4a|webm)$/i.test(name);

        // If the message is a voice memo from the user, show a simple text confirmation.
        // Otherwise, for admin voice memos or other files, show the player/link.
        const isUserVoiceMessage = msg.message.startsWith('[voice:') && msg.sender_type === 'user';

        if (isUserVoiceMessage) {
            messageContentHTML = `<div class="message-content"><i>Voice message sent</i></div>`;
        } else if (msg.message.startsWith('[file:') || msg.message.startsWith('[voice:')) {
            const isVoice = msg.message.startsWith('[voice:');
            const filename = msg.message.substring(isVoice ? 7 : 6, msg.message.length - 1);
            const fileUrl = `${BASE_URL}file_handler.php?convo_id=${state.conversationId}&file=${filename}`;
            const waveformPath = "M0,14 C10,2,15,26,25,14 S40,2,50,14 S65,26,75,14 S90,2,100,14 S115,26,125,14 S140,2,150,14";

            if (isImage(filename)) { // Check for images first
                // Removed the anchor tag to prevent opening in a new link
                messageContentHTML = `<img src="${fileUrl}" class="max-w-full border" alt="User uploaded image">`;
                messageEl.classList.add('p-1'); // Add a little padding to the bubble itself for media
            } else if (isAudio(filename) || isVoice) { // Then check for audio/voice to correctly handle .webm voice memos
                const playerId = `audio-player-${msg.id || Date.now()}`; // Use timestamp as fallback for locally created messages
                messageContentHTML = `
                    <div class="new-audio-player" id="${playerId}" data-src="${fileUrl}">
                        <button type="button" class="play-pause-btn">
                            <svg class="play-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                            <svg class="pause-icon" style="display:none;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M5.75 4.75a.75.75 0 00-.75.75v9.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75v-9.5a.75.75 0 00-.75-.75h-1.5zm6.5 0a.75.75 0 00-.75.75v9.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75v-9.5a.75.75 0 00-.75-.75h-1.5z" /></svg>
                        </button>
                        <div class="player-right">
                            <div class="progress-container">
                                <svg class="waveform-progress" viewBox="0 0 150 28" preserveAspectRatio="none"><path d="${waveformPath}"></path></svg>
                                <input type="range" class="progress-bar-seeker" value="0" min="0" max="100" step="0.1">
                            </div>
                            <div class="time-container">
                                <span class="current-time">0:00</span> / <span class="duration">0:00</span>
                            </div>
                        </div>
                    </div>`;
            } else if (isVideo(filename)) { // Then check for videos
                messageContentHTML = `<video src="${fileUrl}" class="max-w-full border" controls></video>`;
                messageEl.classList.add('p-1');
            } else {
                messageContentHTML = `<a href="${fileUrl}" target="_blank" class="font-semibold text-blue-600 hover:underline flex items-center gap-2"><svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.122 2.122l7.81-7.81" /></svg><span>${escapeHTML(filename)}</span></a>`;
            }
            messageContentHTML = `<div class="message-content">${messageContentHTML}</div>`;
        } else if (msg.sender_type === 'system') {
            // System messages don't need a bubble
            wrapper.className = 'chat-message-wrapper system-wrapper';
            messageEl.className = 'chat-message system';
            messageContentHTML = escapeHTML(msg.message);
        } else {
            messageContentHTML = `<div class="message-content">${escapeHTML(msg.message)}</div>`;
        }

        const timestampHTML = time ? `<div class="timestamp">${time}</div>` : '';
        messageEl.innerHTML = messageContentHTML + timestampHTML;

        wrapper.appendChild(messageEl);
        chatBody.insertBefore(wrapper, chatBody.querySelector('.system-wrapper, #admin-typing-indicator'));

        // If it's a playable voice message (i.e., not from the current user), initialize its player.
        if (msg.message.startsWith('[voice:') && msg.sender_type !== 'user') {
            const playerId = `audio-player-${msg.id || Date.now()}`;
            initAudioPlayer(playerId);
        }

        // Scroll to bottom
        chatBody.scrollTop = chatBody.scrollHeight;
    };

    const renderCurrentChat = (isEnded = false) => {
        const headerTitle = state.adminName ? `Chat with ${state.adminName}` : 'Live Support';
        renderHeader(headerTitle, [
            { text: 'History', onClick: showWelcomePage },
            { text: isEnded ? 'New Chat' : 'End Chat', onClick: isEnded ? startNewChatFlow : confirmEndChat },
            { text: '×', title: 'Hide Chat', isIcon: true, onClick: toggleChatWindow }
        ]);

        if (state.chatStatus === 'pending' || state.chatStatus === 'pending_agent_acceptance') {
            chatViewContainer.innerHTML = `
                <div class="p-6 text-center flex-grow flex flex-col justify-center items-center">
                    <div class="typing-indicator mb-4"><span></span><span></span><span></span></div>
                    <h2 class="text-xl font-bold text-gray-800">Connecting to an agent...</h2>
                    <p class="text-gray-600 mt-2">Please wait, our support team is busy. An agent will be with you shortly.</p>
                </div>
            `;
            return;
        }

        // Render the main layout
        chatViewContainer.innerHTML = `
            <div class="chat-body"><div id="admin-typing-indicator" class="typing-indicator" style="display: none;"><span></span><span></span><span></span></div></div>
            <div class="chat-footer"></div>
        `;
        
        // Populate existing messages
        state.messages.forEach(msg => appendMessage(msg));

        // Render the footer with its controls
        renderChatFooter(isEnded);
    };

    const renderHistoryView = async () => {
        renderHeader('Viewing History', [{ text: 'Back', onClick: showWelcomePage }]);
        chatViewContainer.innerHTML = `<div class="p-4 text-center">Loading messages...</div>`;

        const response = await fetch(`${BASE_URL}ajax?action=get_chat_messages&conversation_id=${state.viewingHistoryId}&is_history=1`);
        const data = await response.json();
        
        if (data.success) {
            const messagesHTML = data.messages.map(msg => {
                // Simplified rendering for history, can be enhanced later
                let content = '';
                if (msg.message.startsWith('[file:')) {
                    content = `<i>Sent a file: ${escapeHTML(msg.message.substring(6, msg.message.length - 1))}</i>`;
                } else if (msg.message.startsWith('[voice:')) {
                    content = `<i>Sent a voice message.</i>`;
                } else {
                    content = escapeHTML(msg.message);
                }

                return `<div class="chat-message-wrapper ${msg.sender_type}-wrapper">
                            <div class="chat-message ${msg.sender_type}">
                                <div class="message-content">${content}</div>
                                <div class="timestamp">${new Date(msg.created_at).toLocaleString()}</div>
                            </div>
                        </div>`;
            }).join('');
            chatViewContainer.innerHTML = `<div class="chat-body">${messagesHTML}</div>`;
            const chatBody = chatViewContainer.querySelector('.chat-body');
            if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
        } else {
            chatViewContainer.innerHTML = `<div class="p-4 text-center text-red-500">${data.message || 'Could not load history.'}</div>`;
        }
    };

    const renderChatFooter = (isEnded) => {
        const footerContainer = chatViewContainer.querySelector('.chat-footer');
        const waveformPath = "M0,14 C10,2,15,26,25,14 S40,2,50,14 S65,26,75,14 S90,2,100,14 S115,26,125,14 S140,2,150,14";
        if (!footerContainer) return;
        const isChatActive = !isEnded && state.chatStatus === 'open';


footerContainer.innerHTML = `
    <form id="chat-message-form" class="w-full flex items-center gap-2">
        ${state.voiceMemoUrl ? `
            <div class="flex-grow flex items-center gap-2">
                <div class="custom-audio-player footer-preview" id="voice-memo-preview-player" data-src="${state.voiceMemoUrl}">
                    <button type="button" class="play-pause-btn">
                        <svg class="play-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" /></svg>
                        <svg class="pause-icon" style="display:none;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M5.75 4.75a.75.75 0 00-.75.75v9.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75v-9.5a.75.75 0 00-.75-.75h-1.5zm6.5 0a.75.75 0 00-.75.75v9.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75v-9.5a.75.75 0 00-.75-.75h-1.5z" /></svg>
                    </button>
                    <div class="player-controls">
                        <div class="progress-bar-container">
                            <div class="progress-bar-fill"></div>
                        </div>
                        <div class="time-display">
                            <span class="current-time">0:00</span> / <span class="duration">0:00</span>
                        </div>
                    </div>
                </div>
                <button type="button" id="cancel-voice-memo-btn" title="Cancel Voice Memo" class="cancel-voice-memo-btn">
                    <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>

                ` : `
                    <input type="text" id="chat-message-input" placeholder="${isEnded ? 'This chat has ended.' : 'Type your message...'}" autocomplete="off" ${isEnded ? 'disabled' : ''}>
                    
                    ${state.allowFileUpload ? `
                        <input type="file" id="chat-file-input" class="hidden" accept="image/*,application/pdf,audio/*,video/*">
                        <button type="button" id="chat-file-upload-btn" title="Upload File" class="flex-shrink-0 bg-gray-200 text-gray-600 hover:bg-gray-300 rounded-full w-10 h-10 flex items-center justify-center">
                            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.122 2.122l7.81-7.81" /></svg>
                        </button>
                    ` : ''}
                    ${isChatActive && state.allowVoiceUpload ? `
                        <button type="button" id="chat-voice-record-btn" title="Record Voice Message" class="flex-shrink-0 rounded-full w-10 h-10 flex items-center justify-center transition-colors ${state.isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-purple-600 text-white hover:bg-purple-700'}">
                            <svg class="w-5 h-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 006-6v-1.5a6 6 0 00-12 0v1.5a6 6 0 006 6z" /><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z" /></svg>
                        </button>
                    ` : ''}
                `}
                <button type="submit" title="Send" ${isEnded ? 'disabled' : ''}>
                    <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                </button>
            </form>
        `;

        if (!isEnded) {
            document.getElementById('chat-message-form').addEventListener('submit', handleSendMessage);

            if (state.voiceMemoUrl) {
                document.getElementById('cancel-voice-memo-btn').addEventListener('click', cancelVoiceMemo);
                initAudioPlayer('voice-memo-preview-player');
            } else {
                const messageInput = document.getElementById('chat-message-input');
                if (messageInput) {
                    messageInput.addEventListener('input', () => {
                        clearTimeout(typingTimer);
                        typingTimer = setTimeout(sendUserTypingEvent, 500);
                    });
                }
            }

            const fileBtn = document.getElementById('chat-file-upload-btn');
            if (fileBtn) fileBtn.addEventListener('click', () => document.getElementById('chat-file-input').click());
            const fileInput = document.getElementById('chat-file-input');
            if (fileInput) fileInput.addEventListener('change', handleFileUpload);

            const voiceBtn = document.getElementById('chat-voice-record-btn');
            if (voiceBtn) voiceBtn.addEventListener('click', toggleVoiceRecording);
        }
    };

    const cancelVoiceMemo = () => {
        if (state.voiceMemoUrl) {
            URL.revokeObjectURL(state.voiceMemoUrl);
        }
        setState({ voiceMemoBlob: null, voiceMemoUrl: null });
    };

    const render = () => {
        chatViewContainer.innerHTML = '<div class="p-4 text-center">Loading...</div>';
        switch (state.view) {
            case 'welcome': renderWelcomePage(); break;
            case 'initial_form': renderInitialForm(); break;
            case 'current_chat': renderCurrentChat(false); break;
            case 'chat_ended': renderCurrentChat(true); break;
            case 'history_view': renderHistoryView(); break;
            default: chatViewContainer.innerHTML = '<div class="p-4 text-center text-red-500">An error occurred.</div>';
        }
    };

    // --- Event Handlers ---
    const toggleChatWindow = () => {
        chatWindow.classList.toggle('open');
        if (chatWindow.classList.contains('open') && state.view === 'current_chat') {
            fetchMessages();
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        // If there's a voice memo, send it instead of text.
        if (state.voiceMemoBlob) {
            uploadVoiceMemo(state.voiceMemoBlob);
            return;
        }

        const chatInput = document.getElementById('chat-message-input');
        const messageText = chatInput.value.trim();
        if (!messageText || !state.conversationId) return;

        chatInput.value = '';
        chatInput.disabled = true;

        const formData = new FormData();
        formData.append('action', 'send_chat_message');
        formData.append('conversation_id', state.conversationId);
        formData.append('message', messageText);
        if (state.guestSessionId) formData.append('guest_session_id', state.guestSessionId);

        try {
            const response = await fetch(`${BASE_URL}ajax`, { method: 'POST', body: formData });
            const data = await response.json();
            if (data.success) {
                state.messages.push(data.message);
                state.lastMessageId = data.message.id;
                appendMessage(data.message);
            } else {
                chatInput.value = messageText;
                showChatAlert(data.message || 'Failed to send message.', 'error');
            }
        } catch (error) {
            console.error('Error sending message:', error);
            chatInput.value = messageText;
        } finally {
            chatInput.disabled = false;
            chatInput.focus();
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !state.conversationId) return;

        // Disable inputs during upload
        const uploadBtn = document.getElementById('chat-file-upload-btn');
        const sendBtn = document.querySelector('#chat-message-form button[type="submit"]');
        if (uploadBtn) uploadBtn.disabled = true;
        if (sendBtn) sendBtn.disabled = true;

        const formData = new FormData();
        formData.append('action', 'upload_chat_file');
        formData.append('conversation_id', state.conversationId);
        formData.append('chat_file', file);

        try {
            const response = await fetch(`${BASE_URL}ajax`, { method: 'POST', body: formData });
            const data = await response.json();
            if (data.success) {
                state.messages.push(data.message);
                state.lastMessageId = data.message.id;
                appendMessage(data.message);
                setState({ allowFileUpload: false }); // Permission is used, update UI to remove button
            } else {
                showChatAlert(data.message || 'Failed to upload file.', 'error');
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            showChatAlert('An error occurred during file upload.', 'error');
        } finally {
            // Re-enable buttons
            if (uploadBtn) uploadBtn.disabled = false;
            if (sendBtn) sendBtn.disabled = false;
        }
    };

    const toggleVoiceRecording = () => {
        if (state.isRecording) {
            stopVoiceRecording();
        } else {
            startVoiceRecording();
        }
    };

    const startVoiceRecording = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showChatAlert('Voice recording is not supported by your browser.', 'error');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            state.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            state.audioChunks = [];

            state.mediaRecorder.addEventListener("dataavailable", event => {
                state.audioChunks.push(event.data);
            });

            state.mediaRecorder.addEventListener("stop", () => {
                // This now creates a preview instead of uploading directly
                const audioBlob = new Blob(state.audioChunks, { type: 'audio/webm' });
                const audioUrl = URL.createObjectURL(audioBlob);
                setState({ isRecording: false, voiceMemoBlob: audioBlob, voiceMemoUrl: audioUrl });
                stream.getTracks().forEach(track => track.stop());
            });

            state.mediaRecorder.start();
            setState({ isRecording: true });
        } catch (err) {
            console.error("Error accessing microphone:", err);
            showChatAlert('Could not access microphone. Please check permissions.', 'error');
        }
    };

    const stopVoiceRecording = () => {
        if (state.mediaRecorder && state.isRecording) {
            state.mediaRecorder.stop();
            setState({ isRecording: false });
        }
    };

    const uploadVoiceMemo = async (blob) => {
        // Clear the preview state immediately
        cancelVoiceMemo();

        const formData = new FormData();
        formData.append('action', 'upload_chat_voice_memo');
        formData.append('conversation_id', state.conversationId);
        formData.append('chat_voice_memo', blob, 'voice-memo.webm');

        const response = await fetch(`${BASE_URL}ajax`, { method: 'POST', body: formData });
        const data = await response.json();
        if (data.success) {
            state.messages.push(data.message);
            appendMessage(data.message);
            setState({ allowVoiceUpload: false }); // Permission is used, update UI
        } else {
            showChatAlert(data.message || 'Failed to upload voice message.', 'error');
        }
    };

    const sendUserTypingEvent = () => {
        if (!state.conversationId) return;
        const formData = new FormData();
        formData.append('action', 'user_typing');
        formData.append('conversation_id', state.conversationId);
        fetch(`${BASE_URL}ajax`, { method: 'POST', body: formData });
    };

    const resetChat = () => {
        stopPolling();
        localStorage.removeItem('chatConversationId');
        setState({
            view: 'welcome',
            conversationId: null,
            lastMessageId: 0,
            messages: []
        });
    };

    const confirmEndChat = () => {
        showChatConfirm({
            title: 'End Chat Session?',
            body: 'Are you sure you want to end this chat session? You can start a new one later.',
            confirmText: 'Yes, End Chat',
            onConfirm: async () => {
                if (!state.conversationId) return;
                const formData = new FormData();
                formData.append('action', 'close_chat_by_user');
                formData.append('conversation_id', state.conversationId);
                await fetch(`${BASE_URL}ajax`, { method: 'POST', body: formData });
                resetChat();
            }
        });
    };

    const showWelcomePage = () => setState({ view: 'welcome' });
    const viewHistoryItem = (id) => setState({ view: 'history_view', viewingHistoryId: id });

    // --- Helpers ---
    const escapeHTML = str => str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
    
    const showChatAlert = (message, type = 'error') => {
        const chatBody = chatViewContainer.querySelector('.chat-body');
        if (!chatBody) return;
        const alertEl = document.createElement('div');
        alertEl.classList.add('chat-system-alert', type);
        alertEl.textContent = message;
        chatBody.appendChild(alertEl);
        chatBody.scrollTop = chatBody.scrollHeight;

        setTimeout(() => {
            alertEl.style.transition = 'opacity 0.5s ease';
            alertEl.style.opacity = '0';
            setTimeout(() => alertEl.remove(), 500);
        }, 4000);
    };

    const showChatConfirm = (options) => {
        let dialog = document.getElementById('chat-confirm-dialog');
        if (!dialog) {
            dialog = document.createElement('div');
            dialog.id = 'chat-confirm-dialog';
            dialog.innerHTML = `
                <div class="chat-confirm-box">
                    <h4 id="chat-confirm-title"></h4>
                    <p id="chat-confirm-body"></p>
                    <div class="chat-confirm-buttons">
                        <button id="chat-confirm-cancel" class="cancel">Cancel</button>
                        <button id="chat-confirm-ok" class="confirm">Confirm</button>
                    </div>
                </div>`;
            chatWindow.appendChild(dialog);
        }

        const titleEl = dialog.querySelector('#chat-confirm-title');
        const bodyEl = dialog.querySelector('#chat-confirm-body');
        const cancelBtn = dialog.querySelector('#chat-confirm-cancel');
        const confirmBtn = dialog.querySelector('#chat-confirm-ok');

        titleEl.textContent = options.title || 'Are you sure?';
        bodyEl.textContent = options.body || '';
        confirmBtn.textContent = options.confirmText || 'Confirm';

        const hideDialog = () => dialog.classList.remove('visible');

        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
        newConfirmBtn.addEventListener('click', () => { hideDialog(); if (typeof options.onConfirm === 'function') options.onConfirm(); });

        const newCancelBtn = cancelBtn.cloneNode(true);
        cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
        newCancelBtn.addEventListener('click', hideDialog);

        dialog.classList.add('visible');
    };

    const initAudioPlayer = (playerId) => {
    const player = document.getElementById(playerId);
    if (!player || player.dataset.initialized) return;
    player.dataset.initialized = 'true';

    const audio = new Audio(player.dataset.src);
    const playPauseBtn = player.querySelector('.play-pause-btn');
    const playIcon = player.querySelector('.play-icon');
    const pauseIcon = player.querySelector('.pause-icon');
    
    // --- MODIFIED SECTION ---
    const progressBarFill = player.querySelector('.progress-bar-fill');
    // We no longer need the waveform or the range seeker input
    const currentTimeSpan = player.querySelector('.current-time');
    const durationSpan = player.querySelector('.duration');
    const progressBarContainer = player.querySelector('.progress-bar-container');
    // --- END MODIFIED SECTION ---

    const formatTime = (seconds) => {
        if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    audio.addEventListener('loadedmetadata', () => {
        if (isFinite(audio.duration)) {
            durationSpan.textContent = formatTime(audio.duration);
        }
    });

    audio.addEventListener('timeupdate', () => {
        if (isFinite(audio.duration)) {
            // --- MODIFIED SECTION ---
            // Update the width of the progress bar fill instead of the clip-path
            const progressPercent = (audio.currentTime / audio.duration) * 100;
            progressBarFill.style.width = `${progressPercent}%`;
            // --- END MODIFIED SECTION ---
        }
        currentTimeSpan.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        player.classList.remove('playing');
        // --- MODIFIED SECTION ---
        if (isFinite(audio.duration)) {
            audio.currentTime = 0; // Reset for re-play
            progressBarFill.style.width = '0%'; // Reset progress bar
        }
        // --- END MODIFIED SECTION ---
    });

    playPauseBtn.addEventListener('click', () => {
        const isPaused = audio.paused;
        if (isPaused) {
            audio.play().catch(e => console.error("Audio play failed:", e));
        } else {
            audio.pause();
        }
        player.classList.toggle('playing', isPaused);
        playIcon.style.display = isPaused ? 'none' : 'block';
        pauseIcon.style.display = isPaused ? 'block' : 'none';
    });
    
    // Optional: Add seeking functionality by clicking the progress bar
    if (progressBarContainer) {
        progressBarContainer.addEventListener('click', (e) => {
            if (!isFinite(audio.duration)) return;
            const rect = progressBarContainer.getBoundingClientRect();
            const clickPosition = e.clientX - rect.left;
            const percentage = clickPosition / rect.width;
            audio.currentTime = audio.duration * percentage;
        });
    }
};

    // --- Initializer ---
    const init = () => {
        // Always set the initial view to 'welcome'.
        setState({ view: 'welcome' });
        
        // If there's an active conversation, we should poll for new messages
        // so we can auto-open the window if an admin replies.
        if (state.conversationId) {
            startPolling();
        }
    };

    chatWidgetButton.addEventListener('click', toggleChatWindow);

    init();
});