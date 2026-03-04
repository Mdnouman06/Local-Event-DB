/* ============================================================
   app.js (Full New Code - Final Version + Reports)
   - "Simple" PHP/MySQL Backend Version
   - Includes CRUD, Login, and Reports
============================================================
*/

// --- New Toast Notification Function ---
function showToast(message, duration = 3000, isError = false) {
    let toast = document.createElement('div');
    toast.className = 'toast-container';
    toast.textContent = message;

    if (isError) {
        toast.style.backgroundColor = '#dc3545'; // Red for error
    }

    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (document.body.contains(toast)) {
                document.body.removeChild(toast);
            }
        }, 500);
    }, duration);
}


// --- Authentication & Helpers ---

function getLoggedInUser() {
    return localStorage.getItem('loggedInUserID');
}

function logUserIn(userId) {
    localStorage.setItem('loggedInUserID', userId);
    window.location.href = 'dashboard.html'; 
}

function logUserOut() {
    localStorage.removeItem('loggedInUserID');
    window.location.href = 'index.html';
}

function updateNavbar() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;
    const loggedIn = getLoggedInUser();

    if (loggedIn) {
        // --- ADDED 'Reports' LINK ---
        navLinks.innerHTML = `
            <li><a href="index.html">Discover</a></li>
            <li><a href="dashboard.html">Dashboard</a></li>
            <li><a href="reports.html">Reports</a></li>
            <li><a href="#" id="logout-button">Logout</a></li>
        `;
    } else {
        navLinks.innerHTML = `
            <li><a href="index.html">Discover</a></li>
            <li><a href="login.html">Login</a></li>
            <li><a href="register.html" class="btn btn-primary">Register</a></li>
        `;
    }
    const logoutButton = document.getElementById('logout-button');
    if (logoutButton) {
        logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            logUserOut();
        });
    }
}

function protectPage() {
    if (!getLoggedInUser()) {
        showToast("You must be logged in to view this page.", 2000, true);
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        throw new Error("User not authenticated");
    }
}

function formatDate(dateString) {
    // Check if dateString is valid, otherwise return a default
    if (!dateString) {
        return "Date not set";
    }
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// --- Page Initializers ---

/**
 * Initializes the Index Page (index.html)
 */
async function initIndexPage() {
    const cityFilter = document.getElementById('filter-city');
    const eventGrid = document.getElementById('event-grid');

    try {
        // Fetch events from our PHP file
        const eventsResponse = await fetch('get_events.php');
        const allEvents = await eventsResponse.json();

        // Populate city filter from the events data
        populateCityFilter(allEvents);
        
        // Add event listener
        if(cityFilter) {
            cityFilter.addEventListener('change', () => renderFilteredEvents(allEvents));
        }
        
        // Initial render
        renderFilteredEvents(allEvents);

    } catch (error) {
        console.error("Failed to load events:", error);
        if(eventGrid) {
            eventGrid.innerHTML = "<p>Error loading events. Please try again later.</p>";
        }
    }

    function populateCityFilter(events) {
        if (!cityFilter) return;
        if (!Array.isArray(events)) return; 
        
        const cities = [...new Set(events.map(event => event.City))];
        cities.sort().forEach(city => {
            if (city) { 
                const option = document.createElement('option');
                option.value = city;
                option.textContent = city;
                cityFilter.appendChild(option);
            }
        });
    }

    function renderFilteredEvents(events) {
        if (!Array.isArray(events)) events = []; 
        const selectedCity = cityFilter ? cityFilter.value : 'all';
        let filteredEvents = events.filter(event => {
            const cityMatch = (selectedCity === 'all') || (event.City === selectedCity);
            return cityMatch;
        });
        renderEventGrid(filteredEvents);
    }

    function renderEventGrid(eventsToRender) {
        if (!eventGrid) return;
        eventGrid.innerHTML = ''; 

        if (eventsToRender.length === 0) {
            eventGrid.innerHTML = '<p>No events found matching your criteria.</p>';
            return;
        }

        eventsToRender.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            card.innerHTML = `
                <a href="event.html?id=${event.Event_ID}">
                    <div class="card-image" style="background-color: #007bff">
                         <span style="color:white; font-weight:bold; font-size: 1.2rem;">${event.City || 'City'}</span>
                    </div>
                    <div class="card-content">
                        <h3>${event.Event_Name}</h3>
                        <p><strong>When:</strong> ${formatDate(event.Start_Date)}</p>
                        <p><strong>Where:</strong> ${event.Venue_Name}, ${event.City || ''}</p>
                    </div>
                </a>
            `;
            eventGrid.appendChild(card);
        });
    }
}

/**
 * Initializes the Event Detail Page (event.html)
 */
async function initEventDetailPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    const content = document.getElementById('event-details-content');

    if (!eventId) {
        if(content) content.innerHTML = '<h1>Error: Event ID not found.</h1>';
        return;
    }

    try {
        const response = await fetch(`get_event_details.php?id=${eventId}`);
        const event = await response.json();

        if (!event || !event.Event_Name) { 
            if(content) content.innerHTML = '<h1>Error: Event not found.</h1>';
            return;
        }

        document.getElementById('event-name').textContent = event.Event_Name;
        document.getElementById('event-date').textContent = `Date: ${formatDate(event.Start_Date)}`;
        document.getElementById('venue-name').textContent = `Venue: ${event.Venue_Name}`;
        document.getElementById('venue-address').textContent = `Address: ${event.Address}, ${event.City}`;
        document.getElementById('organizer-name').textContent = `Organized by: ${event.Organizer_Name || 'Unknown'}`;

        const bookButton = document.getElementById('book-now-button');
        const userId = getLoggedInUser();

        if (bookButton) {
            if (userId) {
                bookButton.textContent = 'Book Now';
                bookButton.addEventListener('click', async () => {
                    
                    const bookingData = {
                        userId: userId,
                        eventId: eventId
                    };
                    
                    const bookResponse = await fetch('book_event.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(bookingData)
                    });
                    
                    const bookResult = await bookResponse.json();
                    
                    if (bookResult.status === 'success') {
                        showToast('Event Booked Successfully!');
                        bookButton.disabled = true;
                        bookButton.textContent = 'Booked!';
                    } else {
                        showToast(bookResult.message, 3000, true);
                    }
                });
            } else {
                bookButton.textContent = 'Login to Book';
                bookButton.addEventListener('click', () => {
                    window.location.href = 'login.html';
                });
            }
        }
    } catch (error) {
        console.error("Failed to load event details:", error);
    }
}

/**
 * Initializes the Dashboard Page (dashboard.html)
 */
async function initDashboardPage() {
    try {
        protectPage(); // <-- This is the page protection!

        const userId = getLoggedInUser();
        
        // Fetch "My Bookings"
        const bookingsList = document.getElementById('my-bookings-list');
        const bookingsResponse = await fetch(`get_my_bookings.php?userId=${userId}`);
        const myBookings = await bookingsResponse.json();
        
        bookingsList.innerHTML = ''; // Clear list
        if (myBookings.length > 0) {
            myBookings.forEach(booking => {
                const item = document.createElement('div');
                item.className = 'list-item';
                item.innerHTML = `
                    <h4>${booking.Event_Name}</h4>
                    <p style="font-weight: bold; color: #007bff;">Booking ID: ${booking.Booking_ID}</p>
                    <p>Booked on: ${formatDate(booking.Booking_Date)}</p>
                    <button class="btn-cancel" data-booking-id="${booking.Booking_ID}">Cancel Booking</button>
                `;
                bookingsList.appendChild(item);
            });
        } else {
            bookingsList.innerHTML = '<p>No bookings found.</p>';
        }

        // Fetch "My Events" (as organizer)
        const eventsList = document.getElementById('my-events-list');
        const eventsResponse = await fetch(`get_my_events.php?userId=${userId}`);
        const myEvents = await eventsResponse.json();

        eventsList.innerHTML = ''; // Clear list
        if (myEvents.length > 0) {
            myEvents.forEach(event => {
                const item = document.createElement('div');
                item.className = 'list-item';
                item.innerHTML = `
                    <h4>${event.Event_Name}</h4>
                    <p>Date: ${formatDate(event.Start_Date)}</p>
                    <p>Tickets: ${event.Total_Tickets}</p>
                    <div class="event-actions">
                        <a href="edit-event.html?id=${event.Event_ID}" class="btn-edit">Edit</a>
                        <button class="btn-delete" data-event-id="${event.Event_ID}">Delete</button>
                    </div>
                `;
                eventsList.appendChild(item);
            });
        } else {
             eventsList.innerHTML = '<p>You are not organizing any events.</p>';
        }
        
        // Add listeners for all "Cancel Booking" buttons
        bookingsList.querySelectorAll('.btn-cancel').forEach(button => {
            button.addEventListener('click', async (e) => {
                const bookingId = e.target.dataset.bookingId;
                if (confirm('Are you sure you want to cancel this booking?')) {
                    const response = await fetch('cancel_booking.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ bookingId: bookingId })
                    });
                    const result = await response.json();
                    showToast(result.message);
                    if (result.status === 'success') {
                        e.target.closest('.list-item').remove();
                    }
                }
            });
        });

        // Add listeners for all "Delete Event" buttons
        eventsList.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', async (e) => {
                const eventId = e.target.dataset.eventId;
                if (confirm('Are you sure you want to delete this event? This will also cancel all bookings.')) {
                    const response = await fetch('delete_event.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ eventId: eventId })
                    });
                    const result = await response.json();
                    showToast(result.message);
                    if (result.status === 'success') {
                        e.target.closest('.list-item').remove();
                    }
                }
            });
        });

    } catch (error) {
        console.log("Redirecting to login or page load error.");
    }
}

/**
 * Initializes the Create Event Page (create-event.html)
 */
async function initCreateEventPage() {
    try {
        protectPage(); // <-- This is the page protection!
        
        const venueSelect = document.getElementById('event-venue');
        const form = document.getElementById('create-event-form');

        // Fetch venues for the dropdown
        const venueResponse = await fetch('get_venues.php');
        const venues = await venueResponse.json();

        if (venueSelect) {
            venueSelect.innerHTML = '<option value="">-- Select a venue --</option>'; // Clear "Loading..."
            if (Array.isArray(venues)) {
                venues.forEach(venue => {
                    const option = document.createElement('option');
                    option.value = venue.Venue_ID;
                    option.textContent = `${venue.Venue_Name} (${venue.City})`;
                    venueSelect.appendChild(option);
                });
            }
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const eventData = {
                    eventName: form['event-name'].value,
                    eventDate: form['event-date'].value,
                    eventTickets: form['event-tickets'].value,
                    eventVenueId: form['event-venue'].value,
                    organizerId: getLoggedInUser() // Get the logged-in user
                };

                const createResponse = await fetch('create_event.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(eventData)
                });

                const createResult = await createResponse.json();

                if (createResult.status === 'success') {
                    showToast('Event Created Successfully!');
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 2000);
                } else {
                    showToast(createResult.message, 3000, true);
                }
            });
        }
    } catch (error) {
        console.log("Redirecting to login or page load error.");
    }
}

/**
 * Initializes the Login Page (login.html)
 */
function initLoginPage() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const loginData = {
                username: loginForm.username.value,
                password: loginForm.password.value
            };

            const response = await fetch('login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });

            const result = await response.json();

            if (result.status === 'success') {
                logUserIn(result.userId);
            } else {
                showToast(result.message, 3000, true);
            }
        });
    }
}

/**
 * Initializes the Register Page (register.html)
 */
function initRegisterPage() {
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const registerData = {
                username: registerForm.username.value,
                password: registerForm.password.value,
                phone: registerForm.phone.value
            };

            const response = await fetch('register.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registerData)
            });

            const result = await response.json();

            if (result.status === 'success') {
                showToast("Registration successful!");
                logUserIn(result.userId);
            } else {
                showToast(result.message, 3000, true);
            }
        });
    }
}

/**
 * Initializes the Edit Event Page (edit-event.html)
 */
async function initEditEventPage() {
    try {
        protectPage(); // Page is protected
        
        const urlParams = new URLSearchParams(window.location.search);
        const eventId = urlParams.get('id');
        const formContainer = document.querySelector('.form-container');

        if (!eventId) {
            if (formContainer) formContainer.innerHTML = '<h2>Error: No Event ID provided.</h2>';
            return;
        }
        
        const form = document.getElementById('edit-event-form');
        const venueSelect = document.getElementById('event-venue');

        // --- Step 1: Fetch all venues for the dropdown ---
        const venueResponse = await fetch('get_venues.php');
        const venues = await venueResponse.json();

        if (venueSelect) {
            venueSelect.innerHTML = '<option value="">-- Select a venue --</option>';
            if (Array.isArray(venues)) {
                venues.forEach(venue => {
                    const option = document.createElement('option');
                    option.value = venue.Venue_ID;
                    option.textContent = `${venue.Venue_Name} (${venue.City})`;
                    venueSelect.appendChild(option);
                });
            }
        }
        
        // --- Step 2: Fetch data for THIS event (using the new PHP file) ---
        const eventResponse = await fetch(`get_event_for_edit.php?id=${eventId}`);
        const event = await eventResponse.json();
        
        // --- Step 3: Pre-fill the form with the event's data ---
        if (form && event) {
            form['event-name'].value = event.Event_Name;
            // Check if Start_Date is valid before slicing
            if (event.Start_Date) {
                form['event-date'].value = event.Start_Date.slice(0, 16);
            }
            form['event-tickets'].value = event.Total_Tickets;
            form['event-venue'].value = event.Venue_ID; 
        }

        // --- Step 4: Add submit listener to UPDATE the event ---
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const eventData = {
                    eventName: form['event-name'].value,
                    eventDate: form['event-date'].value,
                    eventTickets: form['event-tickets'].value,
                    eventVenueId: form['event-venue'].value
                };

                const updateResponse = await fetch(`update_event.php?id=${eventId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(eventData)
                });

                const updateResult = await updateResponse.json();

                if (updateResult.status === 'success') {
                    showToast('Event Updated Successfully!');
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 2000);
                } else {
                    showToast(updateResult.message, 3000, true);
                }
            });
        }

    } catch (error) {
        console.log("Error loading edit page:", error);
    }
}

/**
 * Initializes the Reports Page (reports.html)
 */
async function initReportsPage() {
    try {
        protectPage(); // Protect this page

        // Get the 4 table bodies
        const popularityBody = document.getElementById('report-popularity-body');
        const usersBody = document.getElementById('report-users-body');
        const venuesBody = document.getElementById('report-venues-body');
        const dailyBody = document.getElementById('report-daily-body');

        // Fetch all 4 reports at the same time
        const [popResponse, usersResponse, venuesResponse, dailyResponse] = await Promise.all([
            fetch('get_report_event_popularity.php'),
            fetch('get_report_top_users.php'),
            fetch('get_report_venue_usage.php'),
            fetch('get_report_daily_bookings.php')
        ]);

        const popularityData = await popResponse.json();
        const usersData = await usersResponse.json();
        const venuesData = await venuesResponse.json();
        const dailyData = await dailyResponse.json();

        // --- 1. Populate Popularity Report ---
        if (popularityBody) {
            popularityBody.innerHTML = ''; // Clear "Loading..."
            if (Array.isArray(popularityData) && popularityData.length > 0) {
                popularityData.forEach(row => {
                    popularityBody.innerHTML += `
                        <tr>
                            <td>${row.Event_Name}</td>
                            <td>${row.Total_Capacity}</td>
                            <td>${row.Tickets_Sold}</td>
                        </tr>
                    `;
                });
            } else {
                popularityBody.innerHTML = '<tr><td colspan="3">No data to display.</td></tr>';
            }
        }

        // --- 2. Populate Top Users Report ---
        if (usersBody) {
            usersBody.innerHTML = ''; // Clear "Loading..."
            if (Array.isArray(usersData) && usersData.length > 0) {
                usersData.forEach(row => {
                    usersBody.innerHTML += `
                        <tr>
                            <td>${row.Username}</td>
                            <td>${row.Total_Bookings_Made}</td>
                        </tr>
                    `;
                });
            } else {
                usersBody.innerHTML = '<tr><td colspan="2">No data to display.</td></tr>';
            }
        }

        // --- 3. Populate Venue Usage Report ---
        if (venuesBody) {
            venuesBody.innerHTML = ''; // Clear "Loading..."
            if (Array.isArray(venuesData) && venuesData.length > 0) {
                venuesData.forEach(row => {
                    venuesBody.innerHTML += `
                        <tr>
                            <td>${row.Venue_Name}</td>
                            <td>${row.City}</td>
                            <td>${row.Number_of_Events}</td>
                        </tr>
                    `;
                });
            } else {
                venuesBody.innerHTML = '<tr><td colspan="3">No data to display.</td></tr>';
            }
        }

        // --- 4. Populate Daily Bookings Report ---
        if (dailyBody) {
            dailyBody.innerHTML = ''; // Clear "Loading..."
            if (Array.isArray(dailyData) && dailyData.length > 0) {
                dailyData.forEach(row => {
                    dailyBody.innerHTML += `
                        <tr>
                            <td>${row.Booking_Day}</td>
                            <td>${row.Total_Bookings}</td>
                        </tr>
                    `;
                });
            } else {
                dailyBody.innerHTML = '<tr><td colspan="2">No data to display.</td></tr>';
            }
        }

    } catch (error) {
        console.log("Error loading reports page:", error);
    }
}


// --- Main Page-Load Router (UPDATED) ---
document.addEventListener('DOMContentLoaded', () => {
    
    updateNavbar();

    const page = document.body.dataset.page;

    if (page === 'index') {
        initIndexPage();
    } else if (page === 'event-details') {
        initEventDetailPage();
    } else if (page === 'dashboard') {
        initDashboardPage();
    } else if (page === 'create-event') {
        initCreateEventPage();
    } else if (page === 'edit-event') { 
        initEditEventPage();
    } else if (page === 'reports') { // <-- ADDED THIS
        initReportsPage();
    } else if (page === 'login') {
        initLoginPage();
    } else if (page === 'register') {
        initRegisterPage();
    }
});