document.addEventListener('DOMContentLoaded', () => {
    // JavaScript for smooth scrolling on navigation links
    document.querySelectorAll('a[href*="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            const targetId = href.substring(href.lastIndexOf('#'));

            // Check if the target element exists on the current page.
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                // If the element is on this page, prevent default link behavior and scroll smoothly.
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // JavaScript for falling leaves effect
    const leafContainer = document.querySelector('.leaf-container');
    if (leafContainer) {
        const numberOfLeaves = 50; // Adjust as needed for density

        const createLeaf = () => {
            const leaf = document.createElement('div');
            leaf.classList.add('leaf');
            leaf.style.width = `${Math.random() * 15 + 10}px`; // Random size between 10px and 25px
            leaf.style.height = leaf.style.width; // Make it circular
            leaf.style.left = `${Math.random() * 100}vw`; // Random horizontal position
            leaf.style.animationDuration = `${Math.random() * 10 + 5}s`; // Random fall duration
            leaf.style.animationDelay = `${Math.random() * -10}s`; // Start at random points
            leafContainer.appendChild(leaf);

            // Remove leaf after it falls to prevent too many elements
            leaf.addEventListener('animationend', () => {
                leaf.remove();
                // Recreate a new leaf to maintain continuous effect
                createLeaf();
            });
        }

        // Create initial leaves
        for (let i = 0; i < numberOfLeaves; i++) {
            createLeaf();
        }
    }

    // Optional: Dynamically adjust video playback rate for a subtle effect
    const video = document.querySelector('.video-background video');
    if (video) {
        video.playbackRate = 0.8; // Slightly slow down the video for a calmer vibe
    }

    // Sticky Header and Scroll to Top Button Logic
    const header = document.getElementById('main-header');
    const scrollToTopBtn = document.getElementById('scrollToTopBtn');
    const heroSection = document.getElementById('home');

    const handleScroll = () => {
        // Show/hide scroll to top button
        if (scrollToTopBtn) {
            if (window.pageYOffset > 300) {
                scrollToTopBtn.classList.add('visible');
            } else {
                scrollToTopBtn.classList.remove('visible');
            }
        }
    };

    window.addEventListener('scroll', handleScroll);

    // Scroll to top functionality
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', function() {
            // Add the 'launched' class to trigger animations
            scrollToTopBtn.classList.add('launched');

            // Wait for the animation to have some effect before scrolling
            setTimeout(() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 100);

            // Remove the class after the animation completes to reset the button
            // The animation duration is 0.8s for the smoke, so we wait a bit longer.
            setTimeout(() => scrollToTopBtn.classList.remove('launched'), 1000);
        });
    }

    // Scroll reveal animation for sections
    const scrollElements = document.querySelectorAll(".reveal-on-scroll");
    const elementInView = (el, offset = 100) => {
        const elementTop = el.getBoundingClientRect().top;
        return elementTop <= (window.innerHeight || document.documentElement.clientHeight) - offset;
    };

    const handleScrollAnimation = () => {
        scrollElements.forEach((el) => {
            if (elementInView(el)) {
                el.classList.add("is-visible");
            }
        });
    };

    window.addEventListener("scroll", handleScrollAnimation);
    // Run on load to check initial visibility
    handleScrollAnimation();
    // Run on load for header and scroll button
    handleScroll();
});