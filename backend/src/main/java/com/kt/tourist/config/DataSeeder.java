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
        if (packageRepository.count() >= 10) return;

        if (packageRepository.count() == 0) {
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

        // Additional packages
        TravelPackage andaman = new TravelPackage();
        andaman.setName("Andaman Island Escape");
        andaman.setDescription("Turquoise waters, coral reefs and pristine white-sand beaches in the Andaman & Nicobar Islands.");
        andaman.setCapacity(20);
        andaman.setTotalDays(6);
        andaman.setTotalNights(5);
        andaman.setPrice(18500.0);
        andaman.setImageUrl("https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800");
        andaman.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(andaman);
        addDestination(andaman, "Port Blair", 2, 1, "Fresh seafood at Aberdeen Bazaar", "Beachside hotel", "Cellular Jail, Ross Island, North Bay Island snorkelling");
        addDestination(andaman, "Havelock Island", 2, 2, "Beach BBQ & coconut cuisine", "Eco-beach resort", "Radhanagar Beach, Elephant Beach scuba diving, kayaking");
        addDestination(andaman, "Neil Island", 2, 2, "Local Andamanese thali", "Seaside cottage", "Natural Bridge, Bharatpur Beach, Laxmanpur Beach sunset");

        TravelPackage varanasi = new TravelPackage();
        varanasi.setName("Varanasi & Prayagraj Pilgrimage");
        varanasi.setDescription("A soul-stirring spiritual journey along the Ganges through India's holiest cities.");
        varanasi.setCapacity(25);
        varanasi.setTotalDays(5);
        varanasi.setTotalNights(4);
        varanasi.setPrice(7500.0);
        varanasi.setImageUrl("https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=800");
        varanasi.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(varanasi);
        addDestination(varanasi, "Varanasi", 3, 2, "Kashi ki chaat, thandai & banarasi paan", "Heritage ghat-view hotel", "Dashashwamedh Ghat aarti, Kashi Vishwanath Temple, Sarnath Buddhist site");
        addDestination(varanasi, "Prayagraj", 2, 2, "UP thali & street food", "Riverside guest house", "Triveni Sangam, Anand Bhawan, Allahabad Fort");

        TravelPackage northeast = new TravelPackage();
        northeast.setName("Northeast India Explorer");
        northeast.setDescription("Explore the hidden gems of Meghalaya, Assam and Sikkim — waterfalls, tea gardens and monasteries.");
        northeast.setCapacity(18);
        northeast.setTotalDays(9);
        northeast.setTotalNights(8);
        northeast.setPrice(16000.0);
        northeast.setImageUrl("https://images.unsplash.com/photo-1585016495481-91613b765f27?w=800");
        northeast.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(northeast);
        addDestination(northeast, "Shillong", 2, 1, "Jadoh (pork rice) & local Khasi cuisine", "Colonial-style guesthouse", "Ward's Lake, Elephant Falls, Don Bosco Museum");
        addDestination(northeast, "Cherrapunji", 2, 2, "Smoked pork & bamboo shoot dishes", "Eco-resort with valley views", "Nohkalikai Falls, Double Decker Living Root Bridge, Mawsmai Cave");
        addDestination(northeast, "Gangtok", 2, 2, "Tibetan thukpa & momos", "Mountain-view hotel", "Rumtek Monastery, MG Marg, Tsomgo Lake day trip");
        addDestination(northeast, "Darjeeling", 3, 3, "Darjeeling tea & Tibetan cuisine", "Heritage tea estate bungalow", "Tiger Hill sunrise, Happy Valley Tea Estate, Batasia Loop");

        TravelPackage coorg = new TravelPackage();
        coorg.setName("Coorg & Wayanad Coffee Trail");
        coorg.setDescription("Misty coffee estates, spice plantations, elephant sanctuaries and cascading waterfalls in South India's Scotland.");
        coorg.setCapacity(16);
        coorg.setTotalDays(5);
        coorg.setTotalNights(4);
        coorg.setPrice(9200.0);
        coorg.setImageUrl("https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=800");
        coorg.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(coorg);
        addDestination(coorg, "Madikeri", 2, 1, "Kodava pandi curry & akki rotti", "Coffee estate homestay", "Abbey Falls, Raja's Seat, Omkareshwara Temple, Madikeri Fort");
        addDestination(coorg, "Kalpetta", 3, 3, "Kerala sadya & bamboo chicken", "Treehouse resort in spice garden", "Edakkal Caves, Banasura Sagar Dam, Chembra Peak trek, Muthanga Wildlife Sanctuary");

        TravelPackage leh = new TravelPackage();
        leh.setName("Leh Ladakh Bike & Culture Tour");
        leh.setDescription("Ride through the world's highest motorable roads, serene monasteries and dramatic moonlike landscapes of Ladakh.");
        leh.setCapacity(12);
        leh.setTotalDays(8);
        leh.setTotalNights(7);
        leh.setPrice(22000.0);
        leh.setImageUrl("https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800");
        leh.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(leh);
        addDestination(leh, "Leh", 2, 1, "Tibetan butter tea & tsampa", "Boutique guesthouse in old town", "Leh Palace, Shanti Stupa, Hall of Fame Museum, Leh market");
        addDestination(leh, "Nubra Valley", 2, 2, "Ladakhi skyu & apricot jam breakfast", "Luxury camp under stars", "Diskit Monastery, Hunder Sand Dunes, Bactrian camel safari");
        addDestination(leh, "Pangong Lake", 2, 2, "Dal-rice & thukpa by the lakeside", "Lakeside glamping tent", "Pangong Tso (134km lake), Spangmik village, Chang La Pass");
        addDestination(leh, "Khardung La & Zanskar", 2, 2, "Army-style langar & local buckwheat bread", "Mountain lodge", "Khardung La Pass (world's highest), Zanskar river rafting, Rangdum Monastery");

        TravelPackage ooty = new TravelPackage();
        ooty.setName("Ooty & Kodaikanal Hill Retreat");
        ooty.setDescription("Rejuvenate among rolling green hills, toy trains, rose gardens and tranquil lakes in Tamil Nadu's Nilgiris.");
        ooty.setCapacity(22);
        ooty.setTotalDays(4);
        ooty.setTotalNights(3);
        ooty.setPrice(6800.0);
        ooty.setImageUrl("https://images.unsplash.com/photo-1599930113854-d6d7fd521f10?w=800");
        ooty.setStatus(PackageStatus.ACTIVE);
        packageRepository.save(ooty);
        addDestination(ooty, "Ooty", 2, 1, "Nilgiri tea, homemade chocolate & varkey", "Colonial heritage hotel", "Ooty Lake, Rose Garden, Botanical Garden, Nilgiri Mountain Railway (toy train)");
        addDestination(ooty, "Kodaikanal", 2, 2, "Kodai cheese, garlic bread & local honey", "Lakeside resort", "Kodaikanal Lake boating, Coaker's Walk, Pillar Rocks, Bryant Park");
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
