package com.kt.tourist.config;

import com.kt.tourist.model.*;
import com.kt.tourist.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final TravelPackageRepository packageRepository;
    private final DestinationRepository destinationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedVehicles();
        seedPackages();
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;

        User admin = new User();
        admin.setName("Admin User");
        admin.setEmail("admin@kt.com");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        admin.setPhone("9000000001");
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);

        User user = new User();
        user.setName("John Traveller");
        user.setEmail("user@kt.com");
        user.setPassword(passwordEncoder.encode("User@123"));
        user.setPhone("9000000002");
        user.setRole(Role.USER);
        userRepository.save(user);
    }

    private void seedVehicles() {
        if (vehicleRepository.count() > 0) return;

        vehicleRepository.save(makeVehicle("Luxury Coach", "KT-BUS-001", 45, 12.5, 15.0, 500.0, "AC Sleeper Coach with WiFi"));
        vehicleRepository.save(makeVehicle("Mini Bus", "KT-BUS-002", 20, 14.0, 12.0, 300.0, "Non-AC Mini Bus"));
        vehicleRepository.save(makeVehicle("SUV", "KT-SUV-001", 6, 16.0, 18.0, 200.0, "AC SUV – ideal for families"));
        vehicleRepository.save(makeVehicle("Sedan", "KT-CAR-001", 4, 18.0, 14.0, 150.0, "AC Sedan for small groups"));
    }

    private Vehicle makeVehicle(String type, String number, int capacity, double mileage,
                                 double charge, double misc, String desc) {
        Vehicle v = new Vehicle();
        v.setVehicleType(type);
        v.setVehicleNumber(number);
        v.setCapacity(capacity);
        v.setMileage(mileage);
        v.setChargePerKm(charge);
        v.setMiscCharges(misc);
        v.setDescription(desc);
        v.setAvailable(true);
        return v;
    }

    private void seedPackages() {
        if (packageRepository.count() > 0) return;

        TravelPackage goa = new TravelPackage();
        goa.setName("Goa Beach Paradise");
        goa.setDescription("Relax on pristine beaches, enjoy water sports and vibrant nightlife in Goa.");
        goa.setCapacity(30);
        goa.setTotalDays(5);
        goa.setTotalNights(4);
        goa.setPrice(8500.0);
        goa.setImageUrl("https://images.unsplash.com/photo-1614082242765-7c98ca0f3df3?w=800");
        goa.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(goa);
        addDestination(goa, "North Goa", 3, 2, "Seafood buffet at beach shacks", "3-star beachfront resort", "Baga Beach, Anjuna Flea Market, Fort Aguada");
        addDestination(goa, "South Goa", 2, 2, "Goan thali & BBQ", "4-star resort with pool", "Palolem Beach, Dudhsagar Falls, Colva Beach");

        TravelPackage kerala = new TravelPackage();
        kerala.setName("Kerala Backwaters & Hills");
        kerala.setDescription("Experience the serene backwaters of Alleppey, misty hills of Munnar and Thekkady wildlife.");
        kerala.setCapacity(20);
        kerala.setTotalDays(7);
        kerala.setTotalNights(6);
        kerala.setPrice(12000.0);
        kerala.setImageUrl("https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800");
        kerala.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(kerala);
        addDestination(kerala, "Munnar", 2, 1, "South Indian breakfast & dinner", "Tea estate homestay", "Tea gardens, Eravikulam National Park, Mattupetty Dam");
        addDestination(kerala, "Thekkady", 2, 2, "Vegetarian & non-veg Kerala meals", "Jungle resort", "Periyar Tiger Reserve boat ride, spice plantation tour");
        addDestination(kerala, "Alleppey", 3, 3, "Fresh fish curry on houseboat", "Luxury houseboat stay", "Backwater cruise, Vembanad Lake, Krishnapuram Palace");

        TravelPackage rajasthan = new TravelPackage();
        rajasthan.setName("Rajasthan Royal Heritage");
        rajasthan.setDescription("Explore magnificent forts, palaces and the desert culture of Royal Rajasthan.");
        rajasthan.setCapacity(40);
        rajasthan.setTotalDays(8);
        rajasthan.setTotalNights(7);
        rajasthan.setPrice(15000.0);
        rajasthan.setImageUrl("https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800");
        rajasthan.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(rajasthan);
        addDestination(rajasthan, "Jaipur", 3, 2, "Rajasthani dal baati churma", "Heritage haveli hotel", "Amber Fort, City Palace, Hawa Mahal, Jantar Mantar");
        addDestination(rajasthan, "Jodhpur", 2, 2, "Authentic Marwari cuisine", "Blue city boutique hotel", "Mehrangarh Fort, Jaswant Thada, Clock Tower market");
        addDestination(rajasthan, "Jaisalmer", 3, 3, "Desert campfire dinner", "Desert camp & tent stay", "Jaisalmer Fort, Sam Sand Dunes camel safari, Patwon ki Haveli");

        TravelPackage himachal = new TravelPackage();
        himachal.setName("Himachal Snow Adventure");
        himachal.setDescription("Trekking, skiing and breathtaking views in the snow-capped mountains of Himachal Pradesh.");
        himachal.setCapacity(15);
        himachal.setTotalDays(6);
        himachal.setTotalNights(5);
        himachal.setPrice(11000.0);
        himachal.setImageUrl("https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800");
        himachal.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(himachal);
        addDestination(himachal, "Shimla", 2, 1, "North Indian cuisine at Mall Road", "Heritage hotel near Mall Road", "The Ridge, Mall Road, Christ Church, Jakhu Temple");
        addDestination(himachal, "Manali", 4, 4, "Himachali dham (traditional meal)", "Snow-view cottage", "Rohtang Pass, Solang Valley skiing, Hidimba Devi Temple");
    }

    private void addDestination(TravelPackage pkg, String name, int days, int nights,
                                  String food, String accommodation, String sightseeing) {
        Destination d = new Destination();
        d.setTravelPackage(pkg);
        d.setDestinationName(name);
        d.setNoOfDays(days);
        d.setNoOfNights(nights);
        d.setFoodDetails(food);
        d.setAccommodationDetails(accommodation);
        d.setSightseeingDetails(sightseeing);
        destinationRepository.save(d);
    }
}
