document.addEventListener('DOMContentLoaded', () => {
    const scheduleContainer = document.getElementById('scheduleContainer');
    const searchInput = document.getElementById('searchInput');
    let allTalks = [];

    // Fetch talks from the API
    async function fetchTalks() {
        try {
            const response = await fetch('/api/talks');
            allTalks = await response.json();
            renderTalks(allTalks);
        } catch (error) {
            console.error('Error fetching talks:', error);
            scheduleContainer.innerHTML = '<div class="loading">Error loading schedule. Please try again later.</div>';
        }
    }

    // Render talks to the DOM
    function renderTalks(talks) {
        if (talks.length === 0) {
            scheduleContainer.innerHTML = '<div class="loading">No talks found matching your search.</div>';
            return;
        }

        scheduleContainer.innerHTML = talks.map(talk => `
            <div class="talk-card ${talk.isBreak ? 'break' : ''}">
                <div class="time-slot">
                    ${talk.startTime}
                    <span class="duration">${talk.duration}</span>
                </div>
                <div class="talk-content">
                    <h3>${talk.title}</h3>
                    ${talk.speakers.length > 0 ? `<div class="speakers">${talk.speakers.join(' & ')}</div>` : ''}
                    <p class="description">${talk.description}</p>
                    <div class="categories">
                        ${talk.category.map(cat => `<span class="tag" onclick="filterByCategory('${cat}')">${cat}</span>`).join('')}
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Filter talks based on search input
    function filterTalks() {
        const searchTerm = searchInput.value.toLowerCase();
        const filtered = allTalks.filter(talk => {
            // Include breaks in all views unless searching specifically for a category
            if (talk.isBreak && searchTerm === '') return true;
            if (talk.isBreak && searchTerm !== '') return false;

            return talk.category.some(cat => cat.toLowerCase().includes(searchTerm)) ||
                   talk.title.toLowerCase().includes(searchTerm) ||
                   talk.speakers.some(speaker => speaker.toLowerCase().includes(searchTerm));
        });
        renderTalks(filtered);
    }

    // Global function to allow clicking tags to filter
    window.filterByCategory = (category) => {
        searchInput.value = category;
        filterTalks();
        // Scroll to search box for feedback
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Event listener for search input
    searchInput.addEventListener('input', filterTalks);

    // Initial fetch
    fetchTalks();
});
