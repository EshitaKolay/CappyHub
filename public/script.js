/* CappyHub navigation
   - Updates the active navbar link when a section is clicked or scrolled into view.
*/
document.addEventListener("DOMContentLoaded", () => {
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    function setActiveLink(id) {
        navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function updateActiveLink() {
        if (!sections.length) return;

        // Use a point just below the sticky navbar to decide which section is active.
        const marker = (document.querySelector(".navbar")?.getBoundingClientRect().height || 0) + 24;
        let currentSection = sections[0];

        for (const section of sections) {
            if (section.getBoundingClientRect().top <= marker) {
                currentSection = section;
            } else {
                break;
            }
        }

        // At the bottom of the page, make the last section active.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
            currentSection = sections[sections.length - 1];
        }

        setActiveLink(currentSection.id);
    }

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            const id = link.getAttribute("href").slice(1);
            setActiveLink(id);
            // Recheck after the browser starts scrolling to the anchor.
            window.setTimeout(updateActiveLink, 80);
        });
    });

    window.addEventListener("scroll", updateActiveLink, { passive: true });
    window.addEventListener("resize", updateActiveLink);

    const initialId = window.location.hash.slice(1);
    if (initialId && sections.some((section) => section.id === initialId)) {
        setActiveLink(initialId);
    } else {
        setActiveLink("home");
    }
    updateActiveLink();
});

/* =========================================================
   PAGE DISSOLVE TRANSITION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const transitionLinks =
        document.querySelectorAll(".page-transition-link");

    transitionLinks.forEach((link) => {

        link.addEventListener("click", (event) => {

            event.preventDefault();

            const destination = link.href;

            document.body.classList.add("page-exit");

            setTimeout(() => {

                window.location.href = destination;

            }, 450);

        });

    });

});