// Navigation Toggle for Mobile
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// Flash Animation Control
const flashAnimation = document.getElementById('flashAnimation');
if (flashAnimation) {
    // Create additional flash circles dynamically
    for (let i = 0; i < 5; i++) {
        const circle = document.createElement('div');
        circle.className = 'flash-circle';
        circle.style.width = `${Math.random() * 100 + 50}px`;
        circle.style.height = circle.style.width;
        circle.style.top = `${Math.random() * 100}%`;
        circle.style.left = `${Math.random() * 100}%`;
        circle.style.animationDelay = `${Math.random() * 6}s`;
        flashAnimation.appendChild(circle);
    }
}

// Portfolio Filter
const filterButtons = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

if (filterButtons.length > 0) {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            portfolioItems.forEach(item => {
                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 100);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Comment Form Handling
const commentForm = document.getElementById('commentForm');
const ratingStars = document.querySelectorAll('.rating-stars .star');
const ratingInput = document.getElementById('rating');
const formMessage = document.getElementById('formMessage');

// Counter for avatar images to ensure unique avatars
let avatarCounter = 1;

if (commentForm) {
    // Star Rating Interaction
    ratingStars.forEach(star => {
        star.addEventListener('click', () => {
            const ratingValue = star.getAttribute('data-value');
            ratingInput.value = ratingValue;
            
            // Update star display
            ratingStars.forEach(s => {
                if (s.getAttribute('data-value') <= ratingValue) {
                    s.classList.add('active');
                    s.style.color = '#ffc107';
                } else {
                    s.classList.remove('active');
                    s.style.color = '#ddd';
                }
            });
        });
        
        // Hover effect
        star.addEventListener('mouseover', () => {
            const hoverValue = star.getAttribute('data-value');
            ratingStars.forEach(s => {
                if (s.getAttribute('data-value') <= hoverValue) {
                    s.style.color = '#ffc107';
                }
            });
        });
        
        star.addEventListener('mouseout', () => {
            const currentValue = ratingInput.value;
            ratingStars.forEach(s => {
                if (s.getAttribute('data-value') <= currentValue) {
                    s.style.color = '#ffc107';
                } else {
                    s.style.color = '#ddd';
                }
            });
        });
    });
    
    // Form Submission
    commentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            category: document.getElementById('category').value,
            message: document.getElementById('message').value.trim(),
            rating: ratingInput.value,
            subscribe: document.getElementById('subscribe').checked,
            date: new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        
        // Simple validation
        if (!formData.name || !formData.email || !formData.message) {
            showFormMessage('Please fill in all required fields.', 'error');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            showFormMessage('Please enter a valid email address.', 'error');
            return;
        }
        
        // Show success message
        showFormMessage('Thank you for your comment! It has been submitted successfully.', 'success');
        
        // Create and add new comment element
        const commentAdded = createNewComment(formData);
        
        if (commentAdded) {
            // Show animation for the new comment
            animateNewComment();
            
            // Save to localStorage for persistence
            saveCommentToLocalStorage(formData);
            
            // Reset form
            commentForm.reset();
            ratingInput.value = '0';
            ratingStars.forEach(star => {
                star.classList.remove('active');
                star.style.color = '#ddd';
            });
            
            // Update comment count
            updateCommentCount();
        }
    });
}

function showFormMessage(message, type) {
    if (!formMessage) return;
    
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    formMessage.style.display = 'block';
    
    setTimeout(() => {
        formMessage.style.display = 'none';
    }, 5000);
}

function createNewComment(data) {
    const commentsList = document.querySelector('.comments-list');
    if (!commentsList) return false;
    
    // Create new comment item with enhanced styling
    const commentItem = document.createElement('div');
    commentItem.className = 'comment-item new-comment';
    commentItem.innerHTML = `
        <div class="comment-header">
            <div class="comment-author">
                <img src="https://i.pravatar.cc/40?img=${avatarCounter}" alt="${data.name}">
                <div>
                    <h4>${escapeHTML(data.name)}</h4>
                    <span class="comment-date">${data.date} • Just Now</span>
                </div>
            </div>
            <div class="comment-rating">
                ${generateStarRating(data.rating)}
            </div>
        </div>
        <div class="comment-content">
            <p>${escapeHTML(data.message)}</p>
        </div>
        <div class="comment-category">
            <span class="category-badge">${getCategoryDisplayName(data.category)}</span>
            ${data.subscribe ? '<span class="subscribe-badge">Subscribed</span>' : ''}
        </div>
    `;
    
    // Add to the top of the comments list
    commentsList.insertBefore(commentItem, commentsList.firstChild);
    
    // Increment avatar counter for next comment
    avatarCounter = (avatarCounter % 70) + 1;
    
    return true;
}

function animateNewComment() {
    const newComments = document.querySelectorAll('.new-comment');
    newComments.forEach(comment => {
        comment.style.animation = 'fadeInUp 0.6s ease-out';
        
        // Remove animation class after animation completes
        setTimeout(() => {
            comment.classList.remove('new-comment');
            comment.style.animation = '';
        }, 600);
    });
}

function generateStarRating(rating) {
    const fullStars = '★'.repeat(rating);
    const emptyStars = '☆'.repeat(5 - rating);
    return fullStars + emptyStars;
}

function getCategoryDisplayName(category) {
    const categoryMap = {
        'general': 'General Feedback',
        'portfolio': 'Portfolio Feedback',
        'collaboration': 'Collaboration Inquiry',
        'question': 'Question',
        'other': 'Other'
    };
    return categoryMap[category] || category;
}

function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Local Storage Functions
function saveCommentToLocalStorage(comment) {
    try {
        // Get existing comments from localStorage
        const storedComments = JSON.parse(localStorage.getItem('portfolioComments') || '[]');
        
        // Add new comment with ID and timestamp
        comment.id = Date.now();
        comment.timestamp = new Date().toISOString();
        
        // Add to beginning of array (most recent first)
        storedComments.unshift(comment);
        
        // Keep only last 50 comments to prevent storage issues
        if (storedComments.length > 50) {
            storedComments.length = 50;
        }
        
        // Save back to localStorage
        localStorage.setItem('portfolioComments', JSON.stringify(storedComments));
        
        return true;
    } catch (error) {
        console.error('Error saving comment to localStorage:', error);
        return false;
    }
}

function loadCommentsFromLocalStorage() {
    try {
        const commentsList = document.querySelector('.comments-list');
        if (!commentsList) return;
        
        const storedComments = JSON.parse(localStorage.getItem('portfolioComments') || '[]');
        
        // Clear existing comments (except the default ones)
        const defaultComments = commentsList.querySelectorAll('.comment-item');
        if (defaultComments.length >= 3 && storedComments.length > 0) {
            // Remove all but the first 3 default comments
            for (let i = 3; i < defaultComments.length; i++) {
                defaultComments[i].remove();
            }
        }
        
        // Add stored comments (excluding duplicates)
        storedComments.forEach(comment => {
            // Check if this comment already exists (by checking name and message)
            const existingComments = commentsList.querySelectorAll('.comment-item');
            let isDuplicate = false;
            
            existingComments.forEach(existing => {
                const name = existing.querySelector('h4')?.textContent;
                const message = existing.querySelector('.comment-content p')?.textContent;
                if (name === comment.name && message === comment.message) {
                    isDuplicate = true;
                }
            });
            
            if (!isDuplicate) {
                // Use the comment's avatar index if available, otherwise use random
                const avatarIndex = comment.avatarIndex || avatarCounter;
                avatarCounter = (avatarIndex % 70) + 1;
                
                const commentItem = document.createElement('div');
                commentItem.className = 'comment-item';
                commentItem.innerHTML = `
                    <div class="comment-header">
                        <div class="comment-author">
                            <img src="https://i.pravatar.cc/40?img=${avatarIndex}" alt="${escapeHTML(comment.name)}">
                            <div>
                                <h4>${escapeHTML(comment.name)}</h4>
                                <span class="comment-date">${comment.date}</span>
                            </div>
                        </div>
                        <div class="comment-rating">
                            ${generateStarRating(comment.rating)}
                        </div>
                    </div>
                    <div class="comment-content">
                        <p>${escapeHTML(comment.message)}</p>
                    </div>
                    <div class="comment-category">
                        <span class="category-badge">${getCategoryDisplayName(comment.category)}</span>
                        ${comment.subscribe ? '<span class="subscribe-badge">Subscribed</span>' : ''}
                    </div>
                `;
                
                commentsList.appendChild(commentItem);
            }
        });
        
        // Update comment count
        updateCommentCount();
        
    } catch (error) {
        console.error('Error loading comments from localStorage:', error);
    }
}

function updateCommentCount() {
    const commentsList = document.querySelector('.comments-list');
    if (!commentsList) return;
    
    const commentCount = commentsList.querySelectorAll('.comment-item').length;
    const countElement = document.getElementById('commentCount') || createCommentCountElement();
    
    countElement.textContent = `${commentCount} ${commentCount === 1 ? 'Comment' : 'Comments'}`;
}

function createCommentCountElement() {
    const commentsHeader = document.querySelector('.comments-list-container h3');
    if (!commentsHeader) return null;
    
    const countElement = document.createElement('span');
    countElement.id = 'commentCount';
    countElement.className = 'comment-count';
    countElement.style.cssText = `
        margin-left: 10px;
        background: var(--primary-color);
        color: white;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
    `;
    
    commentsHeader.appendChild(countElement);
    return countElement;
}

// Initialize comments when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Load saved comments from localStorage
    loadCommentsFromLocalStorage();
    
    // Add animation styles for new comments
    if (!document.querySelector('#commentAnimations')) {
        const style = document.createElement('style');
        style.id = 'commentAnimations';
        style.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .new-comment {
                animation: fadeInUp 0.6s ease-out;
            }
            
            .subscribe-badge {
                background: #28a745;
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 11px;
                font-weight: 600;
                margin-left: 5px;
            }
            
            .comment-count {
                margin-left: 10px;
                background: var(--primary-color);
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 600;
            }
            
            /* Enhanced comment styling */
            .comment-item {
                position: relative;
                overflow: hidden;
            }
            
            .comment-item::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                width: 4px;
                height: 100%;
                background: var(--primary-color);
                transition: transform 0.3s ease;
            }
            
            .comment-item:hover::before {
                transform: scaleY(1.2);
            }
            
            .comment-author img {
                transition: transform 0.3s ease;
            }
            
            .comment-item:hover .comment-author img {
                transform: scale(1.1);
            }
            
            /* Comment form enhancements */
            .comment-form input:focus,
            .comment-form select:focus,
            .comment-form textarea:focus {
                border-color: var(--primary-color);
                box-shadow: 0 0 0 3px rgba(74, 111, 165, 0.2);
            }
            
            /* Success state for form */
            .comment-form.success-submit {
                animation: pulseSuccess 2s ease;
            }
            
            @keyframes pulseSuccess {
                0% { background-color: transparent; }
                50% { background-color: rgba(40, 167, 69, 0.1); }
                100% { background-color: transparent; }
            }
        `;
        document.head.appendChild(style);
    }
});

// Smooth Scrolling for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});


// Add active class to current page in navigation
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-menu a');
    
    navLinks.forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
            link.classList.add('active');
        }
    });
});

// Animation on scroll
const animateOnScroll = () => {
    const elements = document.querySelectorAll('.skill-card, .portfolio-item, .comment-item');
    
    elements.forEach(element => {
        const elementPosition = element.getBoundingClientRect().top;
        const screenPosition = window.innerHeight / 1.2;
        
        if (elementPosition < screenPosition) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
};

// Set initial state for animation
document.querySelectorAll('.skill-card, .portfolio-item, .comment-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
});

// Trigger animation on scroll
window.addEventListener('scroll', animateOnScroll);
// Initial check
animateOnScroll();

// ============================
// YouTube Timestamp Functions
// ============================

// YouTube Player Variables
let youtubePlayer = null;
let currentVideoId = 'UCPb_A_RASE'; // Default video ID
let isYouTubeAPILoaded = false;

// YouTube Player Functions
function loadYouTubePlayer() {
    if (typeof YT !== 'undefined' && YT.Player) {
        isYouTubeAPILoaded = true;
        
        youtubePlayer = new YT.Player('youtubePlayer', {
            height: '315',
            width: '560',
            videoId: currentVideoId,
            playerVars: {
                'autoplay': 0,
                'controls': 1,
                'rel': 0,
                'showinfo': 0,
                'modestbranding': 1,
                'fs': 1,
                'playsinline': 1
            },
            events: {
                'onReady': onYouTubePlayerReady,
                'onStateChange': onYouTubePlayerStateChange,
                'onError': onYouTubePlayerError
            }
        });
    } else {
        // Try again after 1 second if API isn't loaded yet
        setTimeout(loadYouTubePlayer, 1000);
    }
}

function onYouTubePlayerReady(event) {
    console.log('YouTube Player Ready');
    // Start updating current time display
    setInterval(updateYouTubeCurrentTime, 1000);
    
    // Initialize timestamp functionality
    initYouTubeTimestamps();
}

function onYouTubePlayerStateChange(event) {
    // Update active chapter when video state changes
    updateActiveYouTubeChapter();
}

function onYouTubePlayerError(event) {
    console.error('YouTube Player Error:', event.data);
    document.getElementById('youtubePlayer').innerHTML = 
        '<div class="youtube-error" style="padding: 20px; text-align: center; color: #666;">' +
        '<i class="fas fa-exclamation-triangle"></i> Error loading YouTube video.' +
        '<br><a href="https://www.youtube.com/watch?v=' + currentVideoId + '" target="_blank" style="color: var(--primary-color);">' +
        'Watch on YouTube directly</a></div>';
}

// Timestamp Functions
function jumpToYouTubeTime(seconds) {
    if (youtubePlayer && youtubePlayer.seekTo) {
        youtubePlayer.seekTo(seconds, true);
        youtubePlayer.playVideo();
        
        // Highlight the clicked chapter
        highlightYouTubeChapter(seconds);
        
        // Show feedback
        showYouTubeJumpFeedback(seconds);
    } else {
        // Fallback for iframe without API
        const iframe = document.querySelector('.video-wrapper iframe');
        if (iframe) {
            const newSrc = iframe.src.split('?')[0] + '?start=' + seconds + '&autoplay=1';
            iframe.src = newSrc;
            highlightYouTubeChapter(seconds);
            showYouTubeJumpFeedback(seconds);
        }
    }
}

function playYouTubeVideo() {
    if (youtubePlayer && youtubePlayer.playVideo) {
        youtubePlayer.playVideo();
    }
}

function pauseYouTubeVideo() {
    if (youtubePlayer && youtubePlayer.pauseVideo) {
        youtubePlayer.pauseVideo();
    }
}

function restartYouTubeVideo() {
    if (youtubePlayer && youtubePlayer.seekTo) {
        youtubePlayer.seekTo(0, true);
        youtubePlayer.playVideo();
        highlightYouTubeChapter(0);
    }
}

function updateYouTubeCurrentTime() {
    if (youtubePlayer && youtubePlayer.getCurrentTime) {
        try {
            const currentTime = youtubePlayer.getCurrentTime();
            const formattedTime = formatYouTubeTime(currentTime);
            
            // Update current time display
            const timeDisplay = document.getElementById('currentVideoTime');
            if (timeDisplay) {
                timeDisplay.textContent = formattedTime;
            }
            
            // Update active chapter
            updateActiveYouTubeChapter();
        } catch (error) {
            // Player might not be ready
        }
    }
}

function updateActiveYouTubeChapter() {
    if (youtubePlayer && youtubePlayer.getCurrentTime) {
        try {
            const currentTime = youtubePlayer.getCurrentTime();
            highlightYouTubeChapter(currentTime);
        } catch (error) {
            // Player might not be ready
        }
    }
}

function highlightYouTubeChapter(seconds) {
    const chapters = document.querySelectorAll('.playlist-item[data-timestamp]');
    let activeChapter = null;
    
    chapters.forEach(chapter => {
        const timestamp = parseInt(chapter.getAttribute('data-timestamp'));
        chapter.classList.remove('active');
        
        // Find the chapter that corresponds to this time
        // We'll activate the chapter whose timestamp is <= current time
        if (seconds >= timestamp) {
            activeChapter = chapter;
        }
    });
    
    // If we found a chapter, activate it
    if (activeChapter) {
        activeChapter.classList.add('active');
    }
}

function formatYouTubeTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showYouTubeJumpFeedback(seconds) {
    // Remove any existing feedback
    const existingFeedback = document.querySelector('.jump-feedback');
    if (existingFeedback) {
        existingFeedback.remove();
    }
    
    // Create new feedback
    const feedback = document.createElement('div');
    feedback.className = 'jump-feedback';
    feedback.innerHTML = `<i class="fas fa-forward"></i> Jumped to ${formatYouTubeTime(seconds)}`;
    
    document.body.appendChild(feedback);
    
    // Auto-remove after animation
    setTimeout(() => {
        if (feedback.parentNode) {
            feedback.remove();
        }
    }, 2000);
}

function loadDifferentYouTubeVideo(videoId) {
    if (youtubePlayer && youtubePlayer.loadVideoById) {
        currentVideoId = videoId;
        youtubePlayer.loadVideoById(videoId);
        
        // Reset chapters
        const chapters = document.querySelectorAll('.playlist-item');
        chapters.forEach(chapter => chapter.classList.remove('active'));
        if (chapters.length > 0) {
            chapters[0].classList.add('active');
        }
        
        // Update current time display
        const timeDisplay = document.getElementById('currentVideoTime');
        if (timeDisplay) {
            timeDisplay.textContent = '0:00';
        }
    }
}

function initYouTubeTimestamps() {
    // Add click events to timestamp buttons
    document.querySelectorAll('.timestamp-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const text = this.textContent || this.innerText;
            const timeMatch = text.match(/\((\d+):(\d+)\)/);
            if (timeMatch) {
                const minutes = parseInt(timeMatch[1]);
                const seconds = parseInt(timeMatch[2]);
                const totalSeconds = (minutes * 60) + seconds;
                jumpToYouTubeTime(totalSeconds);
            }
        });
    });
    
    // Add click events to playlist items
    document.querySelectorAll('.playlist-item[data-timestamp]').forEach(item => {
        const jumpBtn = item.querySelector('.jump-btn');
        if (jumpBtn) {
            jumpBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                const timestamp = parseInt(item.getAttribute('data-timestamp'));
                jumpToYouTubeTime(timestamp);
            });
        }
        
        // Click on entire item (except button)
        item.addEventListener('click', function(e) {
            if (!e.target.classList.contains('jump-btn') && 
                !e.target.closest('.jump-btn')) {
                const timestamp = parseInt(item.getAttribute('data-timestamp'));
                jumpToYouTubeTime(timestamp);
            }
        });
    });
    
    // Add click events to control buttons
    document.querySelectorAll('.control-btn').forEach(btn => {
        const action = btn.getAttribute('onclick');
        if (!action) {
            btn.addEventListener('click', function() {
                const text = this.textContent || this.innerText;
                if (text.includes('Play')) playYouTubeVideo();
                if (text.includes('Pause')) pauseYouTubeVideo();
                if (text.includes('Restart')) restartYouTubeVideo();
            });
        }
    });
    
    // Add click events to gallery items
    document.querySelectorAll('.gallery-item[data-video-id]').forEach(item => {
        item.addEventListener('click', function() {
            const videoId = this.getAttribute('data-video-id');
            if (videoId) {
                loadDifferentYouTubeVideo(videoId);
                
                // Update active state
                document.querySelectorAll('.gallery-item').forEach(i => {
                    i.classList.remove('active');
                });
                this.classList.add('active');
            }
        });
    });
    
    // Initialize with first chapter active
    const firstChapter = document.querySelector('.playlist-item[data-timestamp]');
    if (firstChapter) {
        firstChapter.classList.add('active');
    }
}

// Initialize YouTube functionality when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the video page
    const videoPage = document.querySelector('.video-section');
    if (videoPage) {
        // Load YouTube API if not already loaded
        if (typeof YT === 'undefined') {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
            
            // Create a placeholder for the player
            const videoWrapper = document.querySelector('.video-wrapper');
            if (videoWrapper) {
                videoWrapper.innerHTML = '<div id="youtubePlayer"></div>';
            }
            
            // Global function that YouTube API calls
            window.onYouTubeIframeAPIReady = function() {
                loadYouTubePlayer();
            };
        } else {
            // API already loaded
            loadYouTubePlayer();
        }
        
        // Initialize timestamps
        setTimeout(initYouTubeTimestamps, 1000);
    }
});
