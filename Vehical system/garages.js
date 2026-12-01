
const locationBtn = document.getElementById("locationBtn");
const locationStatus = document.getElementById("locationStatus");
const searchGarageBtn = document.getElementById("searchGarageBtn");
const garageType = document.getElementById("garageType");
const towingBtn = document.getElementById("towingBtn");
const fuelBtn = document.getElementById("fuelBtn");

let userLatitude = null;
let userLongitude = null;

// Get user's current location
function detectLocation() {
    if (!navigator.geolocation) {
        locationStatus.textContent =
            "Geolocation is not supported by your browser.";
        return;
    }

    locationStatus.textContent = "Detecting your location...";
    locationBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        function(position) {
            userLatitude = position.coords.latitude;
            userLongitude = position.coords.longitude;

            locationStatus.textContent =
                "Location detected successfully! Accuracy: " +
                Math.round(position.coords.accuracy) + " meters.";

            locationBtn.disabled = false;
        },
        function(error) {
            locationBtn.disabled = false;

            switch (error.code) {
                case 1:
                    locationStatus.textContent =
                        "Location permission denied. Please allow access.";
                    break;
                case 2:
                    locationStatus.textContent =
                        "Location unavailable. Check your device settings.";
                    break;
                case 3:
                    locationStatus.textContent =
                        "Location request timed out. Try again.";
                    break;
                default:
                    locationStatus.textContent =
                        "Unable to detect your location.";
            }
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000
        }
    );
}

// Open a Google Maps search
function searchNearby(service) {
    if (userLatitude === null || userLongitude === null) {
        alert("Please detect your location first.");
        return;
    }

    const query = encodeURIComponent(
        service + " near " + userLatitude + "," + userLongitude
    );

    const mapsUrl =
        "https://www.google.com/maps/search/?api=1&query=" + query;

    window.open(mapsUrl, "_blank", "noopener,noreferrer");
}

// Button events
locationBtn.addEventListener("click", detectLocation);

searchGarageBtn.addEventListener("click", function() {
    searchNearby(garageType.value);
});

towingBtn.addEventListener("click", function() {
    searchNearby("vehicle towing service");
});

fuelBtn.addEventListener("click", function() {
    searchNearby("fuel station");
});
