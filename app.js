/* ============================================================
   SkyPulse v2 — Smart Atmospheric Weather Studio
   Multi-source Location Search (Open-Meteo + Nominatim + BD/Global)
   Live Radar Map • Wind Compass • Moon Phase • Daily Story • Alerts
   ============================================================ */

(() => {
  'use strict';

  const DEFAULT_CITIES = [
    { name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka' },
    { name: 'Chattogram', country: 'Bangladesh', lat: 22.3569, lon: 91.7832, tz: 'Asia/Dhaka' },
    { name: 'Sylhet', country: 'Bangladesh', lat: 24.8949, lon: 91.8687, tz: 'Asia/Dhaka' },
    { name: "Cox's Bazar", country: 'Bangladesh', lat: 21.4272, lon: 92.0058, tz: 'Asia/Dhaka' },
    { name: 'Rajshahi', country: 'Bangladesh', lat: 24.3636, lon: 88.6241, tz: 'Asia/Dhaka' },
    { name: 'Khulna', country: 'Bangladesh', lat: 22.8456, lon: 89.5403, tz: 'Asia/Dhaka' },
    { name: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' },
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  ];

  // Rich built-in directory (Bangla names + legacy spellings + districts + areas + global)
  const PLACE_DIRECTORY = [
    // Divisions & Major Districts of Bangladesh
    { name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka', aliases: ['ঢাকা', 'dacca'] },
    { name: 'Chattogram', country: 'Bangladesh', lat: 22.3569, lon: 91.7832, tz: 'Asia/Dhaka', aliases: ['chittagong', 'চট্টগ্রাম', 'ctg'] },
    { name: 'Sylhet', country: 'Bangladesh', lat: 24.8949, lon: 91.8687, tz: 'Asia/Dhaka', aliases: ['সিলেট'] },
    { name: 'Rajshahi', country: 'Bangladesh', lat: 24.3636, lon: 88.6241, tz: 'Asia/Dhaka', aliases: ['রাজশাহী'] },
    { name: 'Khulna', country: 'Bangladesh', lat: 22.8456, lon: 89.5403, tz: 'Asia/Dhaka', aliases: ['খুলনা'] },
    { name: 'Barishal', country: 'Bangladesh', lat: 22.701, lon: 90.3535, tz: 'Asia/Dhaka', aliases: ['barisal', 'বরিশাল'] },
    { name: 'Rangpur', country: 'Bangladesh', lat: 25.7439, lon: 89.2752, tz: 'Asia/Dhaka', aliases: ['রংপুর'] },
    { name: 'Mymensingh', country: 'Bangladesh', lat: 24.7471, lon: 90.4203, tz: 'Asia/Dhaka', aliases: ['ময়মনসিংহ', 'ময়মনসিংহ'] },
    { name: "Cox's Bazar", country: 'Bangladesh', lat: 21.4272, lon: 92.0058, tz: 'Asia/Dhaka', aliases: ['coxs bazar', 'coxsbazar', 'কক্সবাজার'] },
    { name: 'Cumilla', country: 'Bangladesh', lat: 23.4607, lon: 91.1809, tz: 'Asia/Dhaka', aliases: ['comilla', 'কুমিল্লা'] },
    { name: 'Gazipur', country: 'Bangladesh', lat: 23.9999, lon: 90.4203, tz: 'Asia/Dhaka', aliases: ['গাজীপুর'] },
    { name: 'Narayanganj', country: 'Bangladesh', lat: 23.6238, lon: 90.5, tz: 'Asia/Dhaka', aliases: ['নারায়ণগঞ্জ', 'নারায়ণগঞ্জ'] },
    { name: 'Bogura', country: 'Bangladesh', lat: 24.8465, lon: 89.3773, tz: 'Asia/Dhaka', aliases: ['bogra', 'বগুড়া', 'বগুড়া'] },
    { name: 'Jashore', country: 'Bangladesh', lat: 23.1664, lon: 89.2081, tz: 'Asia/Dhaka', aliases: ['jessore', 'যশোর'] },
    { name: 'Kushtia', country: 'Bangladesh', lat: 23.9013, lon: 89.1205, tz: 'Asia/Dhaka', aliases: ['কুষ্টিয়া', 'কুষ্টিয়া'] },
    { name: 'Tangail', country: 'Bangladesh', lat: 24.2513, lon: 89.9167, tz: 'Asia/Dhaka', aliases: ['টাঙ্গাইল'] },
    { name: 'Faridpur', country: 'Bangladesh', lat: 23.6071, lon: 89.8429, tz: 'Asia/Dhaka', aliases: ['ফরিদপুর'] },
    { name: 'Noakhali', country: 'Bangladesh', lat: 22.8696, lon: 91.0994, tz: 'Asia/Dhaka', aliases: ['নোয়াখালী', 'নোয়াখালী'] },
    { name: 'Feni', country: 'Bangladesh', lat: 23.0159, lon: 91.3976, tz: 'Asia/Dhaka', aliases: ['ফেনী'] },
    { name: 'Brahmanbaria', country: 'Bangladesh', lat: 23.9571, lon: 91.1119, tz: 'Asia/Dhaka', aliases: ['ব্রাহ্মণবাড়িয়া', 'bbaria'] },
    { name: 'Chandpur', country: 'Bangladesh', lat: 23.2333, lon: 90.6713, tz: 'Asia/Dhaka', aliases: ['চাঁদপুর'] },
    { name: 'Dinajpur', country: 'Bangladesh', lat: 25.6217, lon: 88.6355, tz: 'Asia/Dhaka', aliases: ['দিনাজপুর'] },
    { name: 'Pabna', country: 'Bangladesh', lat: 24.0064, lon: 89.2372, tz: 'Asia/Dhaka', aliases: ['পাবনা'] },
    { name: 'Sirajganj', country: 'Bangladesh', lat: 24.4534, lon: 89.7007, tz: 'Asia/Dhaka', aliases: ['সিরাজগঞ্জ'] },
    { name: 'Natore', country: 'Bangladesh', lat: 24.4102, lon: 88.9838, tz: 'Asia/Dhaka', aliases: ['নাটোর'] },
    { name: 'Naogaon', country: 'Bangladesh', lat: 24.7936, lon: 88.9318, tz: 'Asia/Dhaka', aliases: ['নওগাঁ'] },
    { name: 'Joypurhat', country: 'Bangladesh', lat: 25.0968, lon: 89.0227, tz: 'Asia/Dhaka', aliases: ['জয়পুরহাট'] },
    { name: 'Satkhira', country: 'Bangladesh', lat: 22.7185, lon: 89.0705, tz: 'Asia/Dhaka', aliases: ['সাতক্ষীরা'] },
    { name: 'Bagerhat', country: 'Bangladesh', lat: 22.6516, lon: 89.7859, tz: 'Asia/Dhaka', aliases: ['বাগেরহাট'] },
    { name: 'Patuakhali', country: 'Bangladesh', lat: 22.3596, lon: 90.3299, tz: 'Asia/Dhaka', aliases: ['পটুয়াখালী'] },
    { name: 'Bhola', country: 'Bangladesh', lat: 22.6859, lon: 90.6482, tz: 'Asia/Dhaka', aliases: ['ভোলা'] },
    { name: 'Habiganj', country: 'Bangladesh', lat: 24.374, lon: 91.4155, tz: 'Asia/Dhaka', aliases: ['হবিগঞ্জ'] },
    { name: 'Moulvibazar', country: 'Bangladesh', lat: 24.4829, lon: 91.7774, tz: 'Asia/Dhaka', aliases: ['মৌলভীবাজার'] },
    { name: 'Sunamganj', country: 'Bangladesh', lat: 25.0658, lon: 91.395, tz: 'Asia/Dhaka', aliases: ['সুনামগঞ্জ'] },
    { name: 'Kishoreganj', country: 'Bangladesh', lat: 24.4449, lon: 90.7766, tz: 'Asia/Dhaka', aliases: ['কিশোরগঞ্জ'] },
    { name: 'Narsingdi', country: 'Bangladesh', lat: 23.9322, lon: 90.7154, tz: 'Asia/Dhaka', aliases: ['নরসিংদী'] },
    { name: 'Manikganj', country: 'Bangladesh', lat: 23.8644, lon: 90.0047, tz: 'Asia/Dhaka', aliases: ['মানিকগঞ্জ'] },
    { name: 'Munshiganj', country: 'Bangladesh', lat: 23.5422, lon: 90.5305, tz: 'Asia/Dhaka', aliases: ['মুন্সীগঞ্জ'] },
    { name: 'Gopalganj', country: 'Bangladesh', lat: 23.0051, lon: 89.8266, tz: 'Asia/Dhaka', aliases: ['গোপালগঞ্জ'] },
    { name: 'Madaripur', country: 'Bangladesh', lat: 23.1641, lon: 90.1897, tz: 'Asia/Dhaka', aliases: ['মাদারীপুর'] },
    { name: 'Bandarban', country: 'Bangladesh', lat: 22.1953, lon: 92.2184, tz: 'Asia/Dhaka', aliases: ['বান্দরবান'] },
    { name: 'Rangamati', country: 'Bangladesh', lat: 22.6533, lon: 92.1789, tz: 'Asia/Dhaka', aliases: ['রাঙ্গামাটি'] },
    { name: 'Khagrachhari', country: 'Bangladesh', lat: 23.1193, lon: 91.9847, tz: 'Asia/Dhaka', aliases: ['খাগড়াছড়ি', 'khagrachari'] },
    { name: 'Jamalpur', country: 'Bangladesh', lat: 24.9375, lon: 89.937, tz: 'Asia/Dhaka', aliases: ['জামালপুর'] },
    { name: 'Netrokona', country: 'Bangladesh', lat: 24.8703, lon: 90.7279, tz: 'Asia/Dhaka', aliases: ['নেত্রকোনা'] },
    { name: 'Sherpur', country: 'Bangladesh', lat: 25.0205, lon: 90.0153, tz: 'Asia/Dhaka', aliases: ['শেরপুর'] },
    { name: 'Panchagarh', country: 'Bangladesh', lat: 26.3411, lon: 88.5542, tz: 'Asia/Dhaka', aliases: ['পঞ্চগড়', 'tetulia'] },
    { name: 'Thakurgaon', country: 'Bangladesh', lat: 26.0337, lon: 88.4617, tz: 'Asia/Dhaka', aliases: ['ঠাকুরগাঁও'] },
    { name: 'Kurigram', country: 'Bangladesh', lat: 25.8054, lon: 89.6362, tz: 'Asia/Dhaka', aliases: ['কুড়িগ্রাম'] },
    { name: 'Gaibandha', country: 'Bangladesh', lat: 25.3288, lon: 89.5281, tz: 'Asia/Dhaka', aliases: ['গাইবান্ধা'] },
    { name: 'Lakshmipur', country: 'Bangladesh', lat: 22.9425, lon: 90.8412, tz: 'Asia/Dhaka', aliases: ['লক্ষ্মীপুর'] },
    // Dhaka Areas & Famous Tourist Spots
    { name: 'Mirpur, Dhaka', country: 'Bangladesh', lat: 23.8223, lon: 90.3654, tz: 'Asia/Dhaka', aliases: ['মিরপুর'] },
    { name: 'Uttara, Dhaka', country: 'Bangladesh', lat: 23.8759, lon: 90.3795, tz: 'Asia/Dhaka', aliases: ['উত্তরা'] },
    { name: 'Dhanmondi, Dhaka', country: 'Bangladesh', lat: 23.7461, lon: 90.3742, tz: 'Asia/Dhaka', aliases: ['ধানমন্ডি'] },
    { name: 'Gulshan, Dhaka', country: 'Bangladesh', lat: 23.7925, lon: 90.4078, tz: 'Asia/Dhaka', aliases: ['গুলশান', 'banani'] },
    { name: 'Savar', country: 'Bangladesh', lat: 23.8583, lon: 90.2667, tz: 'Asia/Dhaka', aliases: ['সাভার'] },
    { name: 'Sajek Valley', country: 'Bangladesh', lat: 23.382, lon: 92.2938, tz: 'Asia/Dhaka', aliases: ['sajek', 'সাজেক'] },
    { name: 'Kuakata', country: 'Bangladesh', lat: 21.8167, lon: 90.1167, tz: 'Asia/Dhaka', aliases: ['কুয়াকাটা'] },
    { name: "Saint Martin's Island", country: 'Bangladesh', lat: 20.6275, lon: 92.3233, tz: 'Asia/Dhaka', aliases: ['saint martin', 'সেন্টমার্টিন'] },
    { name: 'Sreemangal', country: 'Bangladesh', lat: 24.3065, lon: 91.7296, tz: 'Asia/Dhaka', aliases: ['srimangal', 'শ্রীমঙ্গল'] },
    { name: 'Sundarbans', country: 'Bangladesh', lat: 21.9497, lon: 89.1833, tz: 'Asia/Dhaka', aliases: ['সুন্দরবন'] },
    // Major Global Cities
    { name: 'Kolkata', country: 'India', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata', aliases: ['calcutta', 'কলকাতা'] },
    { name: 'New Delhi', country: 'India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata', aliases: ['delhi', 'দিল্লি'] },
    { name: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata', aliases: ['bombay', 'মুম্বাই'] },
    { name: 'Bengaluru', country: 'India', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata', aliases: ['bangalore'] },
    { name: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai', aliases: ['দুবাই'] },
    { name: 'Mecca', country: 'Saudi Arabia', lat: 21.3891, lon: 39.8579, tz: 'Asia/Riyadh', aliases: ['makkah', 'মক্কা'] },
    { name: 'Medina', country: 'Saudi Arabia', lat: 24.5247, lon: 39.5692, tz: 'Asia/Riyadh', aliases: ['madinah', 'মদিনা'] },
    { name: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh', aliases: ['রিয়াদ'] },
    { name: 'Doha', country: 'Qatar', lat: 25.2854, lon: 51.531, tz: 'Asia/Qatar', aliases: ['দোহা'] },
    { name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lon: 101.6869, tz: 'Asia/Kuala_Lumpur', aliases: ['kl', 'কুয়ালালামপুর'] },
    { name: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore', aliases: ['সিঙ্গাপুর'] },
    { name: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, tz: 'Asia/Bangkok', aliases: ['ব্যাংকক'] },
    { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo', aliases: ['টোকিও'] },
    { name: 'Seoul', country: 'South Korea', lat: 37.5665, lon: 126.978, tz: 'Asia/Seoul', aliases: ['সিউল'] },
    { name: 'Beijing', country: 'China', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai', aliases: ['বেইজিং'] },
    { name: 'Kathmandu', country: 'Nepal', lat: 27.7172, lon: 85.324, tz: 'Asia/Kathmandu', aliases: ['কাঠমান্ডু'] },
    { name: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, tz: 'Europe/London', aliases: ['লন্ডন'] },
    { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', aliases: ['প্যারিস'] },
    { name: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin', aliases: ['বার্লিন'] },
    { name: 'Rome', country: 'Italy', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome', aliases: ['রোম'] },
    { name: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul', aliases: ['ইস্তাম্বুল'] },
    { name: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', aliases: ['কায়রো'] },
    { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, tz: 'America/New_York', aliases: ['nyc', 'নিউ ইয়র্ক'] },
    { name: 'Los Angeles', country: 'United States', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles', aliases: ['la'] },
    { name: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto', aliases: ['টরন্টো'] },
    { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney', aliases: ['সিডনি'] },
  ];

  // Localization Dictionary (English + Bangla)
  const I18N = {
    en: {
      brandTag: 'Smart Forecast Studio',
      searchPlaceholder: 'Search any city, district, area or press Enter...',
      sound: 'Sound',
      compare: 'Compare',
      card: 'Card',
      live: 'Live',
      demoMode: 'Demo Mode',
      liveNow: 'Live Now',
      previewing: 'Previewing',
      pickOnMap: '📍 Pick on Map',
      dailyBriefing: 'Daily Story',
      rainChance: 'Rain Risk',
      humidity: 'Humidity',
      wind: 'Wind',
      uvIndex: 'UV Index',
      dewPoint: 'Dew Point',
      pressure: 'Pressure',
      timeTravel: 'Time-Travel Forecast',
      scrubberIdle: 'Now • Drag to preview next 24h',
      backToNow: 'Back to Now',
      comfortTitle: 'Comfort & Mood Index',
      airFeel: 'Air Feel',
      mapTitle: 'Live Rain Radar & World Map',
      mapSub: 'Click anywhere on the map to get instant weather for that exact place',
      radarOn: 'Radar ON',
      radarOff: 'Radar OFF',
      playRadar: '▶ Play',
      pauseRadar: '⏸ Pause',
      atmosTitle: 'Wind, Sky & Moon',
      direction: 'Direction',
      gusts: 'Gusts',
      visibility: 'Visibility',
      clouds: 'Cloud Cover',
      bestTimeTitle: 'Smart Activity Windows',
      bestTimeSub: 'Best exact hours in the next 24h calculated from rain, heat, UV, wind & AQI',
      aiScored: 'Smart Scored',
      outfitTitle: 'What to Wear & Carry',
      hourlyTitle: '24-Hour Temperature & Rain Curve',
      hourlySub: 'Hover or tap any hour to inspect exact metrics',
      temp: 'Temp',
      rainProb: 'Rain %',
      aqiTitle: 'Air Quality Shield',
      usAqi: 'US AQI',
      weeklyTitle: '7-Day Outlook',
      weeklySub: 'Tap a day to view wind, UV, sunrise & sunset',
      sunTitle: 'Sun & Golden Hour',
      sunrise: 'Sunrise',
      goldenHour: 'Golden Hour',
      sunset: 'Sunset',
      alertsTitle: 'Smart Alert Rules',
      alertsSub: 'Customize personal weather warnings for your location',
      enableNotify: '🔔 Enable Alerts',
      notifyActive: '✅ Alerts On',
      ruleRain: 'Rain Alert',
      ruleRainSub: 'Warn if rain ≥ threshold',
      ruleHeat: 'Heat Alert',
      ruleHeatSub: 'Warn if feels like ≥ threshold',
      ruleAqi: 'AQI Alert',
      ruleAqiSub: 'Mask warning if US AQI ≥',
      recentTitle: 'Recent Places',
      clear: 'Clear',
      footerData: 'Live weather by Open-Meteo • Map & search by OpenStreetMap & RainViewer',
      footerNote: 'Built with SkyPulse Smart Forecast Engine',
      compareTitle: 'Compare Two Cities',
      compareSub: 'Instant live atmospheric face-off',
      cityA: 'City A (Current)',
      cityB: 'City B',
      loadCityB: 'Load as City B',
      feelsLike: 'Feels like',
      localTime: 'Local time',
      today: 'Today',
      tomorrow: 'Tomorrow',
      now: 'Now',
      daylight: 'daylight',
      comfortWinner: 'More Comfortable',
      snapshotSaved: 'Snapshot card downloaded!',
      pinnedMsg: 'City pinned to quick bar',
      unpinnedMsg: 'City removed from quick bar',
      soundOn: 'Ambient soundscape enabled',
      soundOff: 'Ambient soundscape muted',
      geoLoading: 'Finding your location...',
      geoError: 'GPS blocked on file:// — use Search or click anywhere on the Map!',
      searchEmpty: 'No match found — try another spelling or click on the Map',
      searching: 'Searching worldwide...',
      popularHeader: 'Popular Bangladesh & World Places',
      recentHeader: 'Recent Searches',
      resultsHeader: 'Search Results',
      noAlertsNow: 'All clear — no custom alert thresholds triggered right now.',
      mapSelected: 'Loaded weather from map location!',
    },
    bn: {
      brandTag: 'স্মার্ট আবহাওয়া স্টুডিও',
      searchPlaceholder: 'যেকোনো শহর, জেলা বা এলাকা লিখে Enter চাপুন...',
      sound: 'শব্দ',
      compare: 'তুলনা',
      card: 'কার্ড',
      live: 'লাইভ',
      demoMode: 'ডেমো মোড',
      liveNow: 'এখন লাইভ',
      previewing: 'প্রিভিউ',
      pickOnMap: '📍 ম্যাপে বাছুন',
      dailyBriefing: 'আজকের সারাংশ',
      rainChance: 'বৃষ্টির সম্ভাবনা',
      humidity: 'আর্দ্রতা',
      wind: 'বাতাস',
      uvIndex: 'ইউভি সূচক',
      dewPoint: 'শিশিরাঙ্ক',
      pressure: 'চাপ',
      timeTravel: 'টাইম-ট্রাভেল ফোরকাস্ট',
      scrubberIdle: 'এখন • টেনে পরের ২৪ ঘণ্টা দেখুন',
      backToNow: 'এখনই ফিরুন',
      comfortTitle: 'স্বস্তি ও মুড ইনডেক্স',
      airFeel: 'বাতাসের অনুভূতি',
      mapTitle: 'লাইভ রেইন রাডার ও বিশ্ব ম্যাপ',
      mapSub: 'যেকোনো জায়গায় ক্লিক করলেই সেই স্থানের লাইভ আবহাওয়া দেখা যাবে',
      radarOn: 'রাডার চালু',
      radarOff: 'রাডার বন্ধ',
      playRadar: '▶ চালান',
      pauseRadar: '⏸ থামান',
      atmosTitle: 'বাতাস, আকাশ ও চাঁদ',
      direction: 'দিক',
      gusts: 'দমকা হাওয়া',
      visibility: 'দৃশ্যমানতা',
      clouds: 'মেঘাচ্ছন্নতা',
      bestTimeTitle: 'স্মার্ট কাজের সেরা সময়',
      bestTimeSub: 'বৃষ্টি, তাপ, ইউভি, বাতাস ও বায়ুমান বিশ্লেষণে পরের ২৪ ঘণ্টার সেরা সময়',
      aiScored: 'স্মার্ট স্কোর',
      outfitTitle: 'কী পরবেন ও সঙ্গে নেবেন',
      hourlyTitle: '২৪ ঘণ্টার তাপমাত্রা ও বৃষ্টির গ্রাফ',
      hourlySub: 'বিস্তারিত দেখতে যেকোনো ঘণ্টায় ক্লিক বা হোভার করুন',
      temp: 'তাপমাত্রা',
      rainProb: 'বৃষ্টি %',
      aqiTitle: 'বায়ুমান ও স্বাস্থ্য সুরক্ষা',
      usAqi: 'US AQI',
      weeklyTitle: '৭ দিনের পূর্বাভাস',
      weeklySub: 'বাতাস, ইউভি ও সূর্যোদয়-সূর্যাস্ত দেখতে যেকোনো দিনে ট্যাপ করুন',
      sunTitle: 'সূর্য ও গোল্ডেন আওয়ার',
      sunrise: 'সূর্যোদয়',
      goldenHour: 'গোল্ডেন আওয়ার',
      sunset: 'সূর্যাস্ত',
      alertsTitle: 'স্মার্ট সতর্কতা নিয়ম',
      alertsSub: 'নিজের মতো বৃষ্টি, গরম বা বায়ুমানের সতর্কতা সেট করুন',
      enableNotify: '🔔 অ্যালার্ট চালু',
      notifyActive: '✅ অ্যালার্ট চালু',
      ruleRain: 'বৃষ্টির সতর্কতা',
      ruleRainSub: 'সম্ভাবনা সীমা পার হলে',
      ruleHeat: 'গরমের সতর্কতা',
      ruleHeatSub: 'অনুভূতি তাপমাত্রা সীমা পার হলে',
      ruleAqi: 'বায়ুমান সতর্কতা',
      ruleAqiSub: 'US AQI সীমা পার হলে',
      recentTitle: 'সম্প্রতি দেখা জায়গা',
      clear: 'মুছুন',
      footerData: 'Open-Meteo আবহাওয়া • OpenStreetMap ও RainViewer ম্যাপ ও রাডার',
      footerNote: 'SkyPulse স্মার্ট ফোরকাস্ট ইঞ্জিনে নির্মিত',
      compareTitle: 'দুটি শহরের তুলনা',
      compareSub: 'তাৎক্ষণিক লাইভ আবহাওয়া তুলনা',
      cityA: 'শহর ক (বর্তমান)',
      cityB: 'শহর খ',
      loadCityB: 'শহর খ হিসেবে আনুন',
      feelsLike: 'অনুভূত হচ্ছে',
      localTime: 'স্থানীয় সময়',
      today: 'আজ',
      tomorrow: 'আগামীকাল',
      now: 'এখন',
      daylight: 'দিনের আলো',
      comfortWinner: 'বেশি আরামদায়ক',
      snapshotSaved: 'স্ন্যাপশট কার্ড ডাউনলোড হয়েছে!',
      pinnedMsg: 'শহরটি পিন করা হয়েছে',
      unpinnedMsg: 'শহরটি পিন থেকে সরানো হয়েছে',
      soundOn: 'পরিবেশের শব্দ চালু হয়েছে',
      soundOff: 'পরিবেশের শব্দ বন্ধ হয়েছে',
      geoLoading: 'আপনার অবস্থান খোঁজা হচ্ছে...',
      geoError: 'জিপিএস কাজ করেনি — সার্চ করুন বা নিচের ম্যাপে ক্লিক করুন!',
      searchEmpty: 'কোনো জায়গা পাওয়া যায়নি — অন্য বানান দিন বা ম্যাপে ক্লিক করুন',
      searching: 'সারা বিশ্বে খোঁজা হচ্ছে...',
      popularHeader: 'জনপ্রিয় বাংলাদেশ ও বিশ্ব শহর',
      recentHeader: 'সাম্প্রতিক সার্চ',
      resultsHeader: 'সার্চ ফলাফল',
      noAlertsNow: 'সব স্বাভাবিক — এই মুহূর্তে কোনো সতর্কতা নেই।',
      mapSelected: 'ম্যাপের স্থানের আবহাওয়া লোড হয়েছে!',
    },
  };

  // Weather code map (WMO)
  const WMO = {
    0: { en: 'Clear Sky', bn: 'পরিষ্কার আকাশ', mood: 'clear', icon: 'sun' },
    1: { en: 'Mainly Clear', bn: 'প্রায় পরিষ্কার', mood: 'clear', icon: 'sun' },
    2: { en: 'Partly Cloudy', bn: 'আংশিক মেঘলা', mood: 'cloudy', icon: 'partly' },
    3: { en: 'Overcast', bn: 'ঘন মেঘলা', mood: 'cloudy', icon: 'cloud' },
    45: { en: 'Foggy', bn: 'কুয়াশাচ্ছন্ন', mood: 'fog', icon: 'fog' },
    48: { en: 'Dense Fog', bn: 'ঘন কুয়াশা', mood: 'fog', icon: 'fog' },
    51: { en: 'Light Drizzle', bn: 'হালকা গুঁড়ি গুঁড়ি বৃষ্টি', mood: 'rain', icon: 'drizzle' },
    53: { en: 'Drizzle', bn: 'গুঁড়ি গুঁড়ি বৃষ্টি', mood: 'rain', icon: 'drizzle' },
    55: { en: 'Heavy Drizzle', bn: 'ঘন গুঁড়ি গুঁড়ি বৃষ্টি', mood: 'rain', icon: 'rain' },
    61: { en: 'Light Rain', bn: 'হালকা বৃষ্টি', mood: 'rain', icon: 'rain' },
    63: { en: 'Moderate Rain', bn: 'মাঝারি বৃষ্টি', mood: 'rain', icon: 'rain' },
    65: { en: 'Heavy Rain', bn: 'ভারী বৃষ্টি', mood: 'rain', icon: 'rain' },
    71: { en: 'Light Snow', bn: 'হালকা তুষারপাত', mood: 'snow', icon: 'snow' },
    73: { en: 'Snowfall', bn: 'তুষারপাত', mood: 'snow', icon: 'snow' },
    75: { en: 'Heavy Snow', bn: 'ভারী তুষারপাত', mood: 'snow', icon: 'snow' },
    80: { en: 'Rain Showers', bn: 'বৃষ্টির পশলা', mood: 'rain', icon: 'rain' },
    81: { en: 'Heavy Showers', bn: 'ভারী পশলা বৃষ্টি', mood: 'rain', icon: 'rain' },
    82: { en: 'Cloudburst', bn: 'প্রবল বর্ষণ', mood: 'storm', icon: 'storm' },
    95: { en: 'Thunderstorm', bn: 'বজ্রবৃষ্টি', mood: 'storm', icon: 'storm' },
    96: { en: 'Thunder & Hail', bn: 'বজ্রসহ শিলাবৃষ্টি', mood: 'storm', icon: 'storm' },
    99: { en: 'Severe Storm', bn: 'তীব্র ঝড়বৃষ্টি', mood: 'storm', icon: 'storm' },
  };

  // State
  const state = {
    lang: localStorage.getItem('skypulse_lang') || 'en',
    unit: localStorage.getItem('skypulse_unit') || 'C',
    pinned: loadJson('skypulse_pinned', [...DEFAULT_CITIES]),
    recent: loadJson('skypulse_recent', []),
    rules: loadJson('skypulse_rules', { rain: 60, heat: 35, aqi: 150 }),
    activeCity: null,
    data: null,
    isDemo: false,
    previewIdx: 0,
    cache: new Map(),
    soundOn: false,
    skyMood: 'night',
    skyIntensity: 0.4,
    searchItems: [],
    searchActiveIdx: -1,
  };

  state.activeCity = state.pinned[0] || DEFAULT_CITIES[0];

  const $ = (id) => document.getElementById(id);
  const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;

  function loadJson(key, fallback) {
    try {
      const val = JSON.parse(localStorage.getItem(key) || 'null');
      if (val !== null) return val;
    } catch (_) {}
    return fallback;
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  // Universally supported timeout fetch (no AbortSignal.timeout compatibility bug!)
  async function fetchWithTimeout(url, ms = 7000, options = {}) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      return await fetch(url, { ...options, signal: ctrl ? ctrl.signal : undefined });
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Unit helpers
  const cToDisplay = (c) => (state.unit === 'F' ? Math.round((c * 9) / 5 + 32) : Math.round(c));
  const fmtTemp = (c) => `${cToDisplay(c)}°`;
  const fmtWind = (kmh) =>
    state.unit === 'F' ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 2900);
  }

  function getWmo(code) {
    return WMO[code] || { en: 'Variable', bn: 'পরিবর্তনশীল', mood: 'cloudy', icon: 'partly' };
  }

  function getEmojiForIcon(icon, isDay = 1) {
    if (icon === 'sun') return isDay ? '☀️' : '🌙';
    if (icon === 'partly') return isDay ? '⛅' : '☁️';
    if (icon === 'cloud') return '☁️';
    if (icon === 'fog') return '🌫️';
    if (icon === 'drizzle') return '🌦️';
    if (icon === 'rain') return '🌧️';
    if (icon === 'snow') return '❄️';
    if (icon === 'storm') return '⛈️';
    return '🌤️';
  }

  function getHeroSvg(icon, isDay = 1) {
    if (icon === 'sun' && isDay) {
      return `<svg viewBox="0 0 80 80" fill="none">
        <circle cx="40" cy="40" r="18" fill="url(#s1)"/>
        <g stroke="#FDE047" stroke-width="4" stroke-linecap="round">
          <path d="M40 8v8M40 64v8M8 40h8M64 40h8M17.4 17.4l5.6 5.6M57 57l5.6 5.6M62.6 17.4 57 23M23 57l-5.6 5.6"/>
        </g>
        <defs><linearGradient id="s1" x1="22" y1="22" x2="58" y2="58"><stop stop-color="#FEF08A"/><stop offset="1" stop-color="#F97316"/></linearGradient></defs>
      </svg>`;
    }
    if (icon === 'sun' && !isDay) {
      return `<svg viewBox="0 0 80 80" fill="none">
        <path d="M51.5 16A24 24 0 1 0 64 52.5 20 20 0 0 1 51.5 16Z" fill="url(#m1)"/>
        <circle cx="58" cy="24" r="2.2" fill="#FEF08A"/><circle cx="66" cy="34" r="1.6" fill="#E0F2FE"/>
        <defs><linearGradient id="m1" x1="20" y1="18" x2="62" y2="60"><stop stop-color="#FEF3C7"/><stop offset="1" stop-color="#93C5FD"/></linearGradient></defs>
      </svg>`;
    }
    if (icon === 'rain' || icon === 'drizzle') {
      return `<svg viewBox="0 0 80 80" fill="none">
        <path d="M23 47a13 13 0 0 1-1.2-25.9A18 18 0 0 1 55.8 25 11.5 11.5 0 0 1 56 47H23Z" fill="url(#c1)"/>
        <g stroke="#38BDF8" stroke-width="4" stroke-linecap="round">
          <path d="M27 54l-4 12M41 54l-4 12M55 54l-4 12"/>
        </g>
        <defs><linearGradient id="c1" x1="18" y1="14" x2="60" y2="50"><stop stop-color="#F1F5F9"/><stop offset="1" stop-color="#94A3B8"/></linearGradient></defs>
      </svg>`;
    }
    if (icon === 'storm') {
      return `<svg viewBox="0 0 80 80" fill="none">
        <path d="M23 45a13 13 0 0 1-1.2-25.9A18 18 0 0 1 55.8 23 11.5 11.5 0 0 1 56 45H23Z" fill="url(#c2)"/>
        <path d="M42 46 31 61h9l-4 13 16-18h-9l5-10h-6Z" fill="#FACC15"/>
        <defs><linearGradient id="c2" x1="18" y1="12" x2="60" y2="48"><stop stop-color="#CBD5E1"/><stop offset="1" stop-color="#475569"/></linearGradient></defs>
      </svg>`;
    }
    if (icon === 'snow') {
      return `<svg viewBox="0 0 80 80" fill="none">
        <path d="M23 46a13 13 0 0 1-1.2-25.9A18 18 0 0 1 55.8 24 11.5 11.5 0 0 1 56 46H23Z" fill="#E2E8F0"/>
        <g fill="#BAE6FD"><circle cx="26" cy="56" r="3.5"/><circle cx="40" cy="62" r="3.5"/><circle cx="54" cy="56" r="3.5"/></g>
      </svg>`;
    }
    if (icon === 'fog') {
      return `<svg viewBox="0 0 80 80" fill="none">
        <g stroke="#CBD5E1" stroke-width="5" stroke-linecap="round">
          <path d="M18 30h44" stroke-opacity="0.85"/><path d="M12 42h56"/><path d="M20 54h40" stroke-opacity="0.7"/>
        </g>
      </svg>`;
    }
    if (icon === 'cloud') {
      return `<svg viewBox="0 0 80 80" fill="none">
        <path d="M22 54a14 14 0 0 1-1-28A19 19 0 0 1 57 30a12 12 0 0 1 1 24H22Z" fill="url(#c3)"/>
        <defs><linearGradient id="c3" x1="18" y1="18" x2="62" y2="56"><stop stop-color="#F8FAFC"/><stop offset="1" stop-color="#94A3B8"/></linearGradient></defs>
      </svg>`;
    }
    return `<svg viewBox="0 0 80 80" fill="none">
      <circle cx="50" cy="27" r="13" fill="url(#sp)"/>
      <path d="M20 55a12 12 0 0 1-1-24 16 16 0 0 1 30.5 3.5A10.5 10.5 0 0 1 50 55H20Z" fill="#F1F5F9"/>
      <defs><linearGradient id="sp" x1="38" y1="15" x2="62" y2="39"><stop stop-color="#FEF08A"/><stop offset="1" stop-color="#FB923C"/></linearGradient></defs>
    </svg>`;
  }

  // ============================================================
  // Calculations: Dew Point, Comfort, Muggy, Wind Dir, Moon Phase
  // ============================================================
  function calcDewPoint(tempC, rh) {
    const a = 17.27;
    const b = 237.7;
    const alpha = (a * tempC) / (b + tempC) + Math.log(Math.max(rh, 1) / 100);
    return (b * alpha) / (a - alpha);
  }

  function calcComfort(tempC, rh, windKmh, uv, rainProb, aqi) {
    let score = 100;
    score -= Math.min(42, Math.abs(tempC - 22) * 2.4);
    if (rh > 65) score -= (rh - 65) * 0.55;
    if (rh < 30) score -= (30 - rh) * 0.4;
    if (windKmh > 25) score -= Math.min(18, (windKmh - 25) * 0.65);
    score -= rainProb * 0.22;
    if (uv > 6) score -= (uv - 6) * 2.6;
    if (aqi > 50) score -= Math.min(28, (aqi - 50) * 0.16);
    return Math.max(8, Math.min(99, Math.round(score)));
  }

  function getComfortMeta(score) {
    if (state.lang === 'bn') {
      if (score >= 82) return { tag: 'অসাধারণ', color: '#34d399', msg: 'বাইরে যাওয়ার জন্য একদম পারফেক্ট ও আরামদায়ক আবহাওয়া।' };
      if (score >= 65) return { tag: 'ভালো', color: '#a3e635', msg: 'বেশ স্বস্তিদায়ক। হালকা প্রস্তুতি নিলেই দিনটি দারুণ কাটবে।' };
      if (score >= 46) return { tag: 'মোটামুটি', color: '#fbbf24', msg: 'তাপ, আর্দ্রতা বা বৃষ্টির কারণে কিছুটা অস্বস্তি লাগতে পারে।' };
      return { tag: 'কষ্টকর', color: '#fb7185', msg: 'বাইরে দীর্ঘ সময় থাকলে সাবধান থাকুন ও পানি সাথে রাখুন।' };
    }
    if (score >= 82) return { tag: 'Ideal', color: '#34d399', msg: 'Crisp, balanced atmosphere — ideal for outdoor plans.' };
    if (score >= 65) return { tag: 'Pleasant', color: '#a3e635', msg: 'Comfortable overall with minor heat, breeze, or cloud shifts.' };
    if (score >= 46) return { tag: 'Moderate', color: '#fbbf24', msg: 'Noticeable humidity, heat, or rain risk — pace outdoor trips.' };
    return { tag: 'Harsh', color: '#fb7185', msg: 'Challenging conditions. Stay hydrated, shaded, or indoors if possible.' };
  }

  function getMuggyMeta(dewC) {
    const pct = Math.max(5, Math.min(100, ((dewC - 5) / 22) * 100));
    let label;
    if (state.lang === 'bn') {
      label = dewC < 12 ? 'শুকনো' : dewC < 17 ? 'আরামদায়ক' : dewC < 21 ? 'হালকা ভ্যাপসা' : dewC < 24 ? 'ভ্যাপসা' : 'প্রচণ্ড ভ্যাপসা';
    } else {
      label = dewC < 12 ? 'Crisp & Dry' : dewC < 17 ? 'Fresh' : dewC < 21 ? 'Slightly Humid' : dewC < 24 ? 'Muggy' : 'Oppressive';
    }
    return { pct, label };
  }

  function getAqiMeta(aqi) {
    if (state.lang === 'bn') {
      if (aqi <= 50) return { label: 'ভালো', color: '#34d399', advice: 'বাতাস বেশ পরিষ্কার। যেকোনো বাইরের কাজে নিরাপদ।' };
      if (aqi <= 100) return { label: 'সহনীয়', color: '#facc15', advice: 'সাধারণ মানুষের জন্য ঠিক আছে; সংবেদনশীলরা সাবধান থাকুন।' };
      if (aqi <= 150) return { label: 'সতর্কতা', color: '#fb923c', advice: 'দীর্ঘ সময় বাইরে দৌড়ানো কমান, মাস্ক ব্যবহার ভালো।' };
      if (aqi <= 200) return { label: 'অস্বাস্থ্যকর', color: '#f43f5e', advice: 'বাইরে বের হলে অবশ্যই ভালো মানের মাস্ক পরুন।' };
      return { label: 'খুব খারাপ', color: '#c084fc', advice: 'সম্ভব হলে ঘরে থাকুন ও জানালা বন্ধ রাখুন।' };
    }
    if (aqi <= 50) return { label: 'Good', color: '#34d399', advice: 'Clean, breathable air. Great for workouts & open windows.' };
    if (aqi <= 100) return { label: 'Moderate', color: '#facc15', advice: 'Acceptable air quality; sensitive groups should monitor.' };
    if (aqi <= 150) return { label: 'Sensitive', color: '#fb923c', advice: 'Limit prolonged intense outdoor exertion; consider a mask.' };
    if (aqi <= 200) return { label: 'Unhealthy', color: '#f43f5e', advice: 'Wear a protective mask outdoors and keep indoor air clean.' };
    return { label: 'Very Poor', color: '#c084fc', advice: 'Avoid outdoor exercise and keep windows closed.' };
  }

  function windDirLabel(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }

  function beaufortLabel(kmh) {
    const bn = state.lang === 'bn';
    if (kmh < 6) return bn ? 'শান্ত' : 'Calm';
    if (kmh < 15) return bn ? 'মৃদু বাতাস' : 'Light Breeze';
    if (kmh < 28) return bn ? 'মাঝারি বাতাস' : 'Moderate';
    if (kmh < 42) return bn ? 'ঝোড়ো বাতাস' : 'Fresh Gale';
    return bn ? 'প্রবল বাতাস' : 'Strong Wind';
  }

  // Astronomical Moon Phase calculator (zero API required)
  function getMoonPhase(date = new Date()) {
    const synodic = 29.53058867;
    const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
    const days = (date.getTime() - knownNew) / 86400000;
    const age = ((days % synodic) + synodic) % synodic;
    const illum = Math.round(((1 - Math.cos((age / synodic) * Math.PI * 2)) / 2) * 100);
    const bn = state.lang === 'bn';

    if (age < 1.8) return { glyph: '🌑', name: bn ? 'অমাবস্যা' : 'New Moon', illum };
    if (age < 5.5) return { glyph: '🌒', name: bn ? 'নতুন চাঁদ' : 'Waxing Crescent', illum };
    if (age < 9.2) return { glyph: '🌓', name: bn ? 'প্রথম চতুর্থাংশ' : 'First Quarter', illum };
    if (age < 12.9) return { glyph: '🌔', name: bn ? 'বাড়ন্ত চাঁদ' : 'Waxing Gibbous', illum };
    if (age < 16.6) return { glyph: '🌕', name: bn ? 'পূর্ণিমা' : 'Full Moon', illum };
    if (age < 20.3) return { glyph: '🌖', name: bn ? 'ক্ষয়িষ্ণু চাঁদ' : 'Waning Gibbous', illum };
    if (age < 24.0) return { glyph: '🌗', name: bn ? 'শেষ চতুর্থাংশ' : 'Last Quarter', illum };
    return { glyph: '🌘', name: bn ? 'ক্ষীণ চাঁদ' : 'Waning Crescent', illum };
  }

  function formatHourLabel(iso, idx) {
    if (idx === 0) return t('now');
    const h = Number(iso.slice(11, 13));
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12} ${ampm}`;
  }

  function formatTimeShort(iso) {
    if (!iso || iso.length < 16) return '--:--';
    const h = Number(iso.slice(11, 13));
    const m = iso.slice(14, 16);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  }

  function subtractMinutes(iso, mins) {
    const h = Number(iso.slice(11, 13));
    const m = Number(iso.slice(14, 16));
    let total = h * 60 + m - mins;
    if (total < 0) total += 1440;
    const nh = Math.floor(total / 60);
    const nm = total % 60;
    return `${iso.slice(0, 11)}${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
  }

  // ============================================================
  // Smart Daily Story Briefing (Natural Language)
  // ============================================================
  function buildDailyStory(data) {
    const today = data.daily[0];
    const hrs = data.hourly;
    const peakRain = hrs.reduce((a, b, idx) => (b.rainProb > a.prob ? { prob: b.rainProb, idx, time: b.time } : a), {
      prob: 0,
      idx: 0,
      time: hrs[0].time,
    });
    const maxT = Math.round(today.max);
    const minT = Math.round(today.min);
    const swing = maxT - minT;
    const wmo = getWmo(today.code);
    const aqi = data.aqi.usAqi;

    if (state.lang === 'bn') {
      const rainTxt =
        peakRain.prob >= 45
          ? ` ${formatHourLabel(peakRain.time, peakRain.idx)}-এর দিকে বৃষ্টির সম্ভাবনা সবচেয়ে বেশি (${peakRain.prob}%)।`
          : ' পরবর্তী ২৪ ঘণ্টায় বৃষ্টির ঝুঁকি কম, বাইরে ঘোরাঘুরির জন্য ভালো।';
      const airTxt = aqi > 150 ? ' বায়ুমান খারাপ থাকায় মাস্ক সঙ্গে রাখুন।' : aqi > 100 ? ' সংবেদনশীলরা মাস্ক রাখলে ভালো।' : '';
      return `${state.activeCity.name}-এ আজ ${wmo.bn} থাকতে পারে। তাপমাত্রা ${fmtTemp(today.min)} থেকে ${fmtTemp(today.max)} (পার্থক্য ${swing}°C)।${rainTxt}${airTxt}`;
    }

    const rainTxt =
      peakRain.prob >= 45
        ? ` Peak rain chance arrives around ${formatHourLabel(peakRain.time, peakRain.idx)} (${peakRain.prob}%).`
        : ' Rain chances remain low for the next 24 hours — ideal for outdoor plans.';
    const airTxt = aqi > 150 ? ' Air quality is unhealthy; carry a mask outdoors.' : aqi > 100 ? ' Moderate-to-sensitive air quality — monitor closely.' : '';
    return `Expect ${wmo.en.toLowerCase()} in ${state.activeCity.name} today with temperatures ranging from ${fmtTemp(today.min)} to ${fmtTemp(today.max)} (${swing}°C swing).${rainTxt}${airTxt}`;
  }

  // ============================================================
  // Fetch Live Weather + Air Quality (Open-Meteo, no API key)
  // ============================================================
  async function fetchCityWeather(city) {
    const key = `${city.lat.toFixed(2)},${city.lon.toFixed(2)}`;
    const cached = state.cache.get(key);
    if (cached && Date.now() - cached.ts < 5 * 60 * 1000) {
      return { payload: cached.payload, isDemo: cached.isDemo };
    }

    const wUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,uv_index` +
      `&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,visibility,uv_index,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max,wind_speed_10m_max` +
      `&timezone=auto&forecast_days=7`;

    const aqiUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide&timezone=auto`;

    try {
      const [wRes, aRes] = await Promise.all([
        fetchWithTimeout(wUrl, 8500),
        fetchWithTimeout(aqiUrl, 7500).catch(() => null),
      ]);
      if (!wRes.ok) throw new Error('Weather API error');
      const w = await wRes.json();
      const a = aRes && aRes.ok ? await aRes.json() : null;

      const curTime = w.current.time.slice(0, 13);
      let startIdx = w.hourly.time.findIndex((tm) => tm.slice(0, 13) === curTime);
      if (startIdx < 0) startIdx = 0;

      const hourly = [];
      for (let i = startIdx; i < Math.min(startIdx + 24, w.hourly.time.length); i++) {
        const temp = w.hourly.temperature_2m[i];
        const rh = w.hourly.relative_humidity_2m[i];
        hourly.push({
          time: w.hourly.time[i],
          temp,
          feels: w.hourly.apparent_temperature[i],
          humidity: rh,
          rainProb: w.hourly.precipitation_probability[i] ?? 0,
          code: w.hourly.weather_code[i],
          wind: w.hourly.wind_speed_10m[i],
          windDir: w.hourly.wind_direction_10m?.[i] ?? 180,
          cloud: w.hourly.cloud_cover?.[i] ?? 30,
          visibility: (w.hourly.visibility?.[i] ?? 10000) / 1000,
          uv: w.hourly.uv_index[i] ?? 0,
          isDay: w.hourly.is_day[i],
          dew: calcDewPoint(temp, rh),
        });
      }

      const daily = w.daily.time.map((date, i) => ({
        date,
        code: w.daily.weather_code[i],
        max: w.daily.temperature_2m_max[i],
        min: w.daily.temperature_2m_min[i],
        sunrise: w.daily.sunrise[i],
        sunset: w.daily.sunset[i],
        rainProb: w.daily.precipitation_probability_max[i] ?? 0,
        uvMax: w.daily.uv_index_max[i] ?? 0,
        windMax: w.daily.wind_speed_10m_max[i] ?? 0,
      }));

      const payload = {
        timezone: w.timezone || city.tz || 'UTC',
        current: {
          time: w.current.time,
          temp: w.current.temperature_2m,
          feels: w.current.apparent_temperature,
          humidity: w.current.relative_humidity_2m,
          rainProb: hourly[0]?.rainProb ?? 0,
          code: w.current.weather_code,
          pressure: Math.round(w.current.surface_pressure),
          wind: w.current.wind_speed_10m,
          windDir: w.current.wind_direction_10m ?? hourly[0]?.windDir ?? 180,
          gusts: w.current.wind_gusts_10m ?? Math.round(w.current.wind_speed_10m * 1.4),
          cloud: w.current.cloud_cover ?? hourly[0]?.cloud ?? 25,
          visibility: hourly[0]?.visibility ?? 10,
          uv: w.current.uv_index ?? hourly[0]?.uv ?? 0,
          isDay: w.current.is_day,
          dew: calcDewPoint(w.current.temperature_2m, w.current.relative_humidity_2m),
        },
        hourly,
        daily,
        aqi: {
          usAqi: Math.round(a?.current?.us_aqi ?? 58),
          pm25: (a?.current?.pm2_5 ?? 16.4).toFixed(1),
          pm10: (a?.current?.pm10 ?? 31.2).toFixed(1),
          ozone: Math.round(a?.current?.ozone ?? 64),
          no2: Math.round(a?.current?.nitrogen_dioxide ?? 18),
        },
      };

      state.cache.set(key, { payload, isDemo: false, ts: Date.now() });
      return { payload, isDemo: false };
    } catch (_) {
      const payload = buildDemoWeather(city);
      state.cache.set(key, { payload, isDemo: true, ts: Date.now() });
      return { payload, isDemo: true };
    }
  }

  function buildDemoWeather(city) {
    const seed = Math.abs(Math.sin(city.lat * 12.9898 + city.lon * 78.233)) * 100;
    const isTropical = Math.abs(city.lat) < 27;
    const baseTemp = isTropical ? 24 + (seed % 7) : 9 + (seed % 12);
    const now = new Date();
    const curHour = now.getHours();
    const hourly = [];

    for (let i = 0; i < 24; i++) {
      const h = (curHour + i) % 24;
      const d = new Date(now.getTime() + i * 3600000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}T${String(h).padStart(2, '0')}:00`;
      const wave = Math.sin(((h - 8) / 24) * Math.PI * 2);
      const temp = baseTemp + wave * 4.5;
      const isDay = h >= 6 && h < 18 ? 1 : 0;
      const rainProb = Math.max(5, Math.min(88, Math.round(28 + Math.sin(i * 0.55 + seed) * 32)));
      const code = rainProb > 65 ? 61 : rainProb > 45 ? 2 : isDay ? 1 : 0;
      const rh = Math.max(40, Math.min(92, Math.round(68 - wave * 12)));
      hourly.push({
        time: iso,
        temp,
        feels: temp + (rh > 68 ? 2 : 0),
        humidity: rh,
        rainProb,
        code,
        wind: 8 + Math.round((Math.sin(i * 0.4 + seed) + 1) * 7),
        windDir: Math.round((seed * 7 + i * 11) % 360),
        cloud: Math.min(95, Math.max(10, rainProb + 12)),
        visibility: rainProb > 60 ? 6.5 : 10,
        uv: isDay ? Math.max(0, Math.round(Math.sin(((h - 6) / 12) * Math.PI) * 8)) : 0,
        isDay,
        dew: calcDewPoint(temp, rh),
      });
    }

    const daily = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() + i * 86400000);
      const date = d.toISOString().slice(0, 10);
      const max = baseTemp + 4 + Math.sin(i + seed) * 2.5;
      const min = baseTemp - 4 + Math.cos(i + seed) * 2;
      const rainProb = Math.round(15 + ((seed + i * 19) % 70));
      return {
        date,
        code: rainProb > 60 ? 63 : rainProb > 38 ? 2 : 1,
        max,
        min,
        sunrise: `${date}T06:28`,
        sunset: `${date}T17:32`,
        rainProb,
        uvMax: isTropical ? 7 : 4,
        windMax: 14 + ((i * 5) % 14),
      };
    });

    return {
      timezone: city.tz || 'UTC',
      current: {
        ...hourly[0],
        gusts: Math.round(hourly[0].wind * 1.45),
        pressure: 1013 + Math.round((seed % 8) - 4),
      },
      hourly,
      daily,
      aqi: {
        usAqi: isTropical ? 112 : 42,
        pm25: isTropical ? '39.8' : '10.4',
        pm10: isTropical ? '68.5' : '19.2',
        ozone: 58,
        no2: 24,
      },
    };
  }

  // ============================================================
  // Multi-Source Universal Location Search (Fixes "jekono location")
  // ============================================================
  function matchLocalDirectory(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const scored = [];
    for (const p of PLACE_DIRECTORY) {
      const nameL = p.name.toLowerCase();
      const countryL = p.country.toLowerCase();
      const aliases = (p.aliases || []).map((a) => a.toLowerCase());
      let score = 0;
      if (nameL === q || aliases.some((a) => a === q)) score = 100;
      else if (nameL.startsWith(q) || aliases.some((a) => a.startsWith(q))) score = 80;
      else if (nameL.includes(q) || aliases.some((a) => a.includes(q))) score = 60;
      else if (countryL.includes(q)) score = 30;
      if (score > 0) scored.push({ ...p, score, source: 'BD/Global' });
    }
    return scored.sort((a, b) => b.score - a.score).slice(0, 6);
  }

  async function searchLocations(query) {
    const q = query.trim();
    const local = matchLocalDirectory(q);
    if (!q) return local;

    const isBangla = /[\u0980-\u09FF]/.test(q);
    const langParam = isBangla ? 'bn' : 'en';

    const omPromise = fetchWithTimeout(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=${langParam}&format=json`,
      5500
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((j) =>
        (j?.results || []).map((r) => ({
          name: r.name,
          subtitle: [r.admin1, r.country].filter(Boolean).join(', '),
          country: r.country || '',
          lat: r.latitude,
          lon: r.longitude,
          tz: r.timezone || 'auto',
          source: 'Open-Meteo',
        }))
      )
      .catch(() => []);

    const nomPromise = fetchWithTimeout(
      `https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1&q=${encodeURIComponent(q)}`,
      6000,
      { headers: { 'Accept-Language': isBangla ? 'bn,en' : 'en' } }
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((arr) =>
        (arr || []).map((r) => {
          const parts = (r.display_name || '').split(',').map((s) => s.trim());
          return {
            name: r.name || parts[0],
            subtitle: parts.slice(1, 3).join(', '),
            country: r.address?.country || parts[parts.length - 1] || '',
            lat: Number(r.lat),
            lon: Number(r.lon),
            tz: 'auto',
            source: 'Map',
          };
        })
      )
      .catch(() => []);

    const [om, nom] = await Promise.all([omPromise, nomPromise]);
    const combined = [...local.map((x) => ({ ...x, subtitle: x.country })), ...om, ...nom];

    // Deduplicate by ~5km proximity
    const unique = [];
    for (const item of combined) {
      if (!Number.isFinite(item.lat) || !Number.isFinite(item.lon)) continue;
      const dup = unique.some((u) => Math.abs(u.lat - item.lat) < 0.05 && Math.abs(u.lon - item.lon) < 0.05);
      if (!dup) unique.push(item);
      if (unique.length >= 10) break;
    }
    return unique;
  }

  async function reverseGeocode(lat, lon) {
    // 1. OpenStreetMap Nominatim (super accurate for Bangladesh areas/districts)
    try {
      const res = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=12`,
        5000
      );
      if (res.ok) {
        const d = await res.json();
        const a = d.address || {};
        const name = a.city || a.town || a.suburb || a.county || a.state_district || a.state || d.name;
        if (name) return { name, country: a.country || '' };
      }
    } catch (_) {}
    // 2. Fallback BigDataCloud
    try {
      const rev = await fetchWithTimeout(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
        5000
      );
      if (rev.ok) {
        const r = await rev.json();
        return { name: r.city || r.locality || r.principalSubdivision || 'Selected Spot', country: r.countryName || '' };
      }
    } catch (_) {}
    return { name: `${lat.toFixed(2)}, ${lon.toFixed(2)}`, country: 'Coordinates' };
  }

  // ============================================================
  // Smart Activity Windows & Outfit Advisor
  // ============================================================
  function computeActivities(hourly, aqiVal) {
    const pickBest = (scorer, minHours = 1) => {
      let best = { idx: 0, score: -1 };
      for (let i = 0; i < hourly.length; i++) {
        const s = scorer(hourly[i], i);
        if (s > best.score) best = { idx: i, score: s };
      }
      const start = hourly[best.idx];
      const end = hourly[Math.min(best.idx + minHours, hourly.length - 1)];
      return { start, end, score: Math.max(10, Math.min(99, Math.round(best.score))), idx: best.idx };
    };

    const run = pickBest((h) => {
      let s = 100 - h.rainProb * 0.9 - Math.abs(h.temp - 19) * 3 - h.uv * 4;
      if (h.wind > 24) s -= 15;
      if (aqiVal > 120) s -= 20;
      const hr = Number(h.time.slice(11, 13));
      if (hr >= 5 && hr <= 8) s += 8;
      if (hr >= 17 && hr <= 19) s += 5;
      return s;
    }, 1);

    const laundry = pickBest((h) => {
      if (!h.isDay) return 12;
      return 100 - h.rainProb * 1.15 - Math.max(0, h.humidity - 55) * 0.9 + Math.min(18, h.wind * 0.8) + (h.uv > 3 ? 10 : 0);
    }, 2);

    const commute = pickBest(
      (h) => 100 - h.rainProb * 1.1 - Math.max(0, h.wind - 18) * 1.6 - Math.abs(h.temp - 24) * 1.5,
      1
    );

    const photo = pickBest((h) => {
      const hr = Number(h.time.slice(11, 13));
      const isGolden = hr === 6 || hr === 7 || hr === 16 || hr === 17;
      const isNight = !h.isDay && h.code <= 1;
      return (isGolden ? 86 : isNight ? 78 : 52) - h.rainProb * 0.7 + (h.code === 2 ? 12 : h.code <= 1 ? 8 : -10);
    }, 1);

    const adda = pickBest((h) => {
      const hr = Number(h.time.slice(11, 13));
      const eveningBonus = hr >= 16 && hr <= 21 ? 14 : 0;
      return 88 + eveningBonus - h.rainProb * 0.95 - Math.abs(h.temp - 23) * 2.2 - (h.uv > 5 ? 16 : 0);
    }, 2);

    const nextRainPeak = Math.max(...hourly.slice(0, 12).map((h) => h.rainProb));
    const plantsScore = nextRainPeak >= 60 ? 28 : 88;
    const bn = state.lang === 'bn';

    return [
      {
        emoji: '🏃',
        name: bn ? 'হাঁটা / দৌড়' : 'Run / Walk',
        score: run.score,
        window: `${formatHourLabel(run.start.time, run.idx)} – ${formatHourLabel(run.end.time, run.idx + 1)}`,
        note: bn ? `${fmtTemp(run.start.temp)} • বৃষ্টি ${run.start.rainProb}%` : `${fmtTemp(run.start.temp)} • ${run.start.rainProb}% rain risk`,
      },
      {
        emoji: '👕',
        name: bn ? 'কাপড় শুকানো' : 'Dry Laundry',
        score: laundry.score,
        window: `${formatHourLabel(laundry.start.time, laundry.idx)} – ${formatHourLabel(laundry.end.time, laundry.idx + 2)}`,
        note: bn ? `আর্দ্রতা ${laundry.start.humidity}% • বাতাস ${fmtWind(laundry.start.wind)}` : `${laundry.start.humidity}% RH • ${fmtWind(laundry.start.wind)}`,
      },
      {
        emoji: '🚴',
        name: bn ? 'বাইক / যাতায়াত' : 'Bike Commute',
        score: commute.score,
        window: `${formatHourLabel(commute.start.time, commute.idx)} – ${formatHourLabel(commute.end.time, commute.idx + 1)}`,
        note: bn ? `বৃষ্টি ${commute.start.rainProb}% • বাতাস ${fmtWind(commute.start.wind)}` : `${commute.start.rainProb}% rain • ${fmtWind(commute.start.wind)}`,
      },
      {
        emoji: '📸',
        name: bn ? 'ফটোগ্রাফি' : 'Golden Shot',
        score: photo.score,
        window: `${formatHourLabel(photo.start.time, photo.idx)}`,
        note: bn ? getWmo(photo.start.code).bn : getWmo(photo.start.code).en,
      },
      {
        emoji: '☕',
        name: bn ? 'বাইরের আড্ডা' : 'Outdoor Adda',
        score: adda.score,
        window: `${formatHourLabel(adda.start.time, adda.idx)} – ${formatHourLabel(adda.end.time, adda.idx + 2)}`,
        note: bn ? `অনুভূতি ${fmtTemp(adda.start.feels)}` : `Feels like ${fmtTemp(adda.start.feels)}`,
      },
      {
        emoji: '🌱',
        name: bn ? 'গাছে পানি' : 'Water Plants',
        score: plantsScore,
        window: nextRainPeak >= 60 ? (bn ? 'আজ বাদ দিন' : 'Skip Today') : (bn ? 'সকাল বা বিকাল' : 'Morning / Dusk'),
        note: nextRainPeak >= 60 ? (bn ? `১২ ঘণ্টায় বৃষ্টি ${nextRainPeak}%` : `${nextRainPeak}% rain coming in 12h`) : (bn ? 'বৃষ্টি কম, মাটি আর্দ্র রাখুন' : 'Dry window — water lightly'),
      },
    ];
  }

  function buildOutfitAdvice(cur, hourly, aqiVal) {
    const bn = state.lang === 'bn';
    const feels = cur.feels;
    const maxRain = Math.max(...hourly.slice(0, 10).map((h) => h.rainProb));
    const maxUv = Math.max(cur.uv, ...hourly.slice(0, 8).map((h) => h.uv));
    const items = [];
    let lead;

    if (feels >= 31) {
      lead = bn ? 'গরম ও ঘাম হতে পারে — হালকা সুতি কাপড় ও প্রচুর পানি নিন।' : 'Warm & intense — wear airy cotton layers and hydrate often.';
      items.push({ icon: '👕', title: bn ? 'হালকা সুতি পোশাক' : 'Breathable Cotton Tee', sub: bn ? 'হালকা রঙের আরামদায়ক কাপড়' : 'Light colors reflect heat' });
    } else if (feels >= 23) {
      lead = bn ? 'খুব আরামদায়ক তাপমাত্রা — হালকা ক্যাজুয়াল পোশাক দারুণ মানাবে।' : 'Balanced & pleasant — casual single layer is ideal.';
      items.push({ icon: '👚', title: bn ? 'হালকা ক্যাজুয়াল পোশাক' : 'Relaxed Casual Layer', sub: bn ? 'সন্ধ্যায় হালকা বাতাস থাকতে পারে' : 'Comfortable day to evening' });
    } else if (feels >= 15) {
      lead = bn ? 'হালকা শীতল হাওয়া — একটি পাতলা জ্যাকেট বা শাল রাখুন।' : 'Cool breeze outside — bring a light jacket or cardigan.';
      items.push({ icon: '🧥', title: bn ? 'হালকা জ্যাকেট / হুডি' : 'Light Jacket or Hoodie', sub: bn ? 'লেয়ারিং করলে আরাম পাবেন' : 'Easy to remove indoors' });
    } else {
      lead = bn ? 'ঠান্ডা বেশি — উষ্ণ জ্যাকেট ও ঢেকে রাখা পোশাক পরুন।' : 'Chilly air — layer up with a warm coat or sweater.';
      items.push({ icon: '🧣', title: bn ? 'উষ্ণ জ্যাকেট ও স্কার্ফ' : 'Warm Coat & Knitwear', sub: bn ? 'ঠান্ডা বাতাস থেকে সুরক্ষা' : 'Block heat loss outdoors' });
    }

    if (maxRain >= 35) items.push({ icon: '☂️', title: bn ? 'ছাতা / রেইনকোট নিন' : 'Pack an Umbrella', sub: bn ? `পরের ১০ ঘণ্টায় বৃষ্টি ${maxRain}%` : `${maxRain}% rain risk next 10h` });
    if (maxUv >= 5) items.push({ icon: '🕶️', title: bn ? 'সানগ্লাস ও সানস্ক্রিন' : 'SPF & Sunglasses', sub: bn ? `সর্বোচ্চ ইউভি ${Math.round(maxUv)}` : `Peak UV index ${Math.round(maxUv)}` });
    if (aqiVal > 100) items.push({ icon: '😷', title: bn ? 'মাস্ক ব্যবহার করুন' : 'Carry a Mask', sub: bn ? `বায়ুমান সূচক ${aqiVal}` : `US AQI is ${aqiVal}` });
    if (feels >= 26 || cur.humidity >= 72) items.push({ icon: '💧', title: bn ? 'পানির বোতল সাথে রাখুন' : 'Refillable Water Bottle', sub: bn ? `আর্দ্রতা ${cur.humidity}%` : `${cur.humidity}% humidity` });
    if (items.length < 4 && cur.wind >= 18) items.push({ icon: '👟', title: bn ? 'ভালো গ্রিপের জুতা' : 'Closed Comfortable Shoes', sub: bn ? `বাতাসের গতি ${fmtWind(cur.wind)}` : `Breezy at ${fmtWind(cur.wind)}` });

    return { lead, items: items.slice(0, 4) };
  }

  function determineTheme(sample) {
    const w = getWmo(sample.code);
    const hr = Number(sample.time.slice(11, 13));
    if (w.mood === 'storm') return { theme: 'storm', intensity: 0.95 };
    if (w.mood === 'rain') return { theme: 'rain', intensity: 0.78 };
    if (w.mood === 'snow') return { theme: 'snow', intensity: 0.7 };
    if (w.mood === 'fog') return { theme: 'fog', intensity: 0.65 };
    if (!sample.isDay) return { theme: 'night', intensity: w.mood === 'cloudy' ? 0.5 : 0.35 };
    if (hr >= 16 && hr <= 18) return { theme: 'golden', intensity: 0.5 };
    if (hr >= 5 && hr <= 7) return { theme: 'golden', intensity: 0.45 };
    if (w.mood === 'cloudy') return { theme: 'cloudy', intensity: 0.55 };
    return { theme: 'clear-day', intensity: 0.4 };
  }

  // ============================================================
  // Interactive Leaflet Map + Live RainViewer Radar
  // ============================================================
  let map = null;
  let mapMarker = null;
  let radarLayers = [];
  let radarFrames = [];
  let radarIdx = 0;
  let radarVisible = true;
  let radarTimer = null;

  function initOrUpdateMap(city) {
    $('mapCoords').textContent = `Lat ${city.lat.toFixed(3)}, Lon ${city.lon.toFixed(3)}`;
    if (typeof L === 'undefined') {
      $('weatherMap').innerHTML = `<div class="map-fallback">Map tiles need an internet connection. Search any city or district above!</div>`;
      return;
    }

    if (!map) {
      $('weatherMap').innerHTML = '';
      map = L.map('weatherMap', { zoomControl: true }).setView([city.lat, city.lon], 9);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO',
        maxZoom: 18,
      }).addTo(map);

      map.on('click', async (e) => {
        const { lat, lng } = e.latlng;
        const place = await reverseGeocode(lat, lng);
        showToast(t('mapSelected'));
        loadCity({ name: place.name, country: place.country, lat, lon: lng, tz: 'auto' });
      });

      fetchRainRadar();
    } else {
      map.flyTo([city.lat, city.lon], Math.max(map.getZoom(), 8), { duration: 0.9 });
    }

    if (mapMarker) mapMarker.remove();
    const cur = state.data?.current;
    const popupTxt = cur
      ? `<strong>${city.name}</strong><br/>${fmtTemp(cur.temp)} • ${state.lang === 'bn' ? getWmo(cur.code).bn : getWmo(cur.code).en}`
      : city.name;
    mapMarker = L.circleMarker([city.lat, city.lon], {
      radius: 9,
      fillColor: '#38bdf8',
      color: '#ffffff',
      weight: 2.5,
      fillOpacity: 0.9,
    })
      .addTo(map)
      .bindPopup(popupTxt);
  }

  async function fetchRainRadar() {
    if (!map) return;
    try {
      const res = await fetchWithTimeout('https://api.rainviewer.com/public/weather-maps.json', 6000);
      if (!res.ok) return;
      const json = await res.json();
      const past = json?.radar?.past || [];
      if (!past.length) return;
      radarFrames = past.slice(-6);
      radarLayers = radarFrames.map((f) =>
        L.tileLayer(`https://tilecache.rainviewer.com${f.path}/256/{z}/{x}/{y}/2/1_1.png`, {
          opacity: 0,
          maxZoom: 12,
          attribution: 'RainViewer',
        }).addTo(map)
      );
      radarIdx = radarLayers.length - 1;
      showRadarFrame(radarIdx);
    } catch (_) {
      $('radarTimestamp').textContent = 'Radar temporarily unavailable';
    }
  }

  function showRadarFrame(idx) {
    if (!radarLayers.length) return;
    radarLayers.forEach((layer, i) => layer.setOpacity(radarVisible && i === idx ? 0.58 : 0));
    const ts = radarFrames[idx]?.time;
    if (ts) {
      const d = new Date(ts * 1000);
      $('radarTimestamp').textContent = `RainViewer radar • ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  }

  $('radarToggleBtn').addEventListener('click', () => {
    radarVisible = !radarVisible;
    $('radarToggleBtn').classList.toggle('active', radarVisible);
    $('radarToggleBtn').textContent = radarVisible ? t('radarOn') : t('radarOff');
    showRadarFrame(radarIdx);
  });

  $('radarPlayBtn').addEventListener('click', () => {
    if (!radarLayers.length) return;
    if (radarTimer) {
      clearInterval(radarTimer);
      radarTimer = null;
      $('radarPlayBtn').textContent = t('playRadar');
      return;
    }
    radarVisible = true;
    $('radarToggleBtn').classList.add('active');
    $('radarToggleBtn').textContent = t('radarOn');
    $('radarPlayBtn').textContent = t('pauseRadar');
    radarTimer = setInterval(() => {
      radarIdx = (radarIdx + 1) % radarLayers.length;
      showRadarFrame(radarIdx);
    }, 850);
  });

  $('jumpMapBtn').addEventListener('click', () => {
    $('mapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => map && map.invalidateSize(), 400);
  });

  // ============================================================
  // Rendering Functions
  // ============================================================
  function applyStaticI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    $('langBtn').textContent = state.lang === 'en' ? 'বাং' : 'EN';
    $('unitBtn').textContent = `°${state.unit}`;
    $('radarToggleBtn').textContent = radarVisible ? t('radarOn') : t('radarOff');
    $('radarPlayBtn').textContent = radarTimer ? t('pauseRadar') : t('playRadar');
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      $('notifyBtn').textContent = t('notifyActive');
    }
  }

  function renderCityChips() {
    const list = $('cityChips');
    list.innerHTML = '';
    state.pinned.forEach((city) => {
      const btn = document.createElement('button');
      const active =
        Math.abs(city.lat - state.activeCity.lat) < 0.02 &&
        Math.abs(city.lon - state.activeCity.lon) < 0.02;
      btn.className = `city-chip${active ? ' active' : ''}`;
      btn.textContent = city.name;
      btn.addEventListener('click', () => loadCity(city));
      list.appendChild(btn);
    });

    const isPinned = state.pinned.some(
      (c) => Math.abs(c.lat - state.activeCity.lat) < 0.02 && Math.abs(c.lon - state.activeCity.lon) < 0.02
    );
    $('pinBtn').classList.toggle('pinned', isPinned);
  }

  function renderHeroAndScrubber() {
    if (!state.data) return;
    const idx = state.previewIdx;
    const sample = idx === 0 ? state.data.current : state.data.hourly[idx];
    const today = state.data.daily[0];
    const wmo = getWmo(sample.code);
    const { theme, intensity } = determineTheme(sample);

    document.documentElement.setAttribute('data-theme', theme);
    state.skyMood = theme;
    state.skyIntensity = intensity;

    $('cityName').textContent = state.activeCity.name;
    let localStr = formatTimeShort(sample.time);
    try {
      if (idx === 0) {
        localStr = new Intl.DateTimeFormat(state.lang === 'bn' ? 'bn-BD' : 'en-US', {
          timeZone: state.data.timezone,
          hour: 'numeric',
          minute: '2-digit',
          weekday: 'short',
        }).format(new Date());
      }
    } catch (_) {}

    $('cityMeta').textContent = `${state.activeCity.country || ''} • ${t('localTime')}: ${localStr}`;
    $('timeModeLabel').textContent = idx === 0 ? t('liveNow') : `${t('previewing')} +${idx}h`;
    $('heroIcon').innerHTML = getHeroSvg(wmo.icon, sample.isDay);
    $('heroTemp').textContent = `${cToDisplay(sample.temp)}°`;
    $('heroUnit').textContent = state.unit;
    $('heroCondition').textContent = state.lang === 'bn' ? wmo.bn : wmo.en;
    $('heroRange').textContent = `H: ${fmtTemp(today.max)} • L: ${fmtTemp(today.min)} • ${t('feelsLike')} ${fmtTemp(sample.feels)}`;

    $('kpiRain').textContent = `${sample.rainProb}%`;
    $('kpiHumidity').textContent = `${Math.round(sample.humidity)}%`;
    $('kpiWind').textContent = fmtWind(sample.wind);
    $('kpiUv').textContent = `${Math.round(sample.uv)}`;
    $('kpiDew').textContent = fmtTemp(sample.dew);
    $('kpiPressure').textContent = `${state.data.current.pressure} hPa`;

    // Alert Banner
    const alertEl = $('alertBanner');
    let alertMsg = '';
    if (sample.code >= 95) alertMsg = state.lang === 'bn' ? '⚡ বজ্রবৃষ্টির সতর্কতা — নিরাপদ আশ্রয়ে থাকুন' : '⚡ Thunderstorm risk — avoid open fields';
    else if (sample.rainProb >= state.rules.rain) alertMsg = state.lang === 'bn' ? `🌧️ বৃষ্টির সম্ভাবনা ${sample.rainProb}% — ছাতা নিন` : `🌧️ Rain probability ${sample.rainProb}% — carry an umbrella`;
    else if (state.data.aqi.usAqi >= state.rules.aqi) alertMsg = state.lang === 'bn' ? `😷 বায়ুমান ${state.data.aqi.usAqi} — মাস্ক ব্যবহার করুন` : `😷 High AQI (${state.data.aqi.usAqi}) — wear a mask outdoors`;
    else if (sample.feels >= state.rules.heat) alertMsg = state.lang === 'bn' ? `🥵 তাপ অনুভূতি ${fmtTemp(sample.feels)} — বেশি পানি পান করুন` : `🥵 Feels like ${fmtTemp(sample.feels)} — stay cool & hydrated`;
    alertEl.textContent = alertMsg;
    alertEl.classList.toggle('hidden', !alertMsg);

    // Scrubber
    $('timeScrubber').value = idx;
    $('scrubberReadout').textContent =
      idx === 0
        ? t('scrubberIdle')
        : `${formatHourLabel(sample.time, idx)} • ${fmtTemp(sample.temp)} • ${state.lang === 'bn' ? wmo.bn : wmo.en} (${sample.rainProb}%)`;
    $('resetTimeBtn').classList.toggle('hidden', idx === 0);
    $('scrubberTicks').innerHTML = [0, 6, 12, 18, 23]
      .filter((i) => state.data.hourly[i])
      .map((i) => `<span>${formatHourLabel(state.data.hourly[i].time, i)}</span>`)
      .join('');

    // Comfort Ring
    const score = calcComfort(sample.feels, sample.humidity, sample.wind, sample.uv, sample.rainProb, state.data.aqi.usAqi);
    const cm = getComfortMeta(score);
    const circ = 2 * Math.PI * 56;
    const prog = $('comfortProgress');
    prog.style.strokeDasharray = `${circ}`;
    prog.style.strokeDashoffset = `${circ * (1 - score / 100)}`;
    prog.style.stroke = cm.color;
    $('comfortScore').textContent = score;
    $('comfortTag').textContent = cm.tag;
    $('comfortTag').style.color = cm.color;
    $('comfortSummary').textContent = cm.msg;

    const muggy = getMuggyMeta(sample.dew);
    $('muggyLabel').textContent = muggy.label;
    $('muggyFill').style.width = `${muggy.pct}%`;

    // Wind Compass & Moon Phase
    const dir = sample.windDir ?? state.data.current.windDir ?? 0;
    $('windArrowGroup').setAttribute('transform', `rotate(${dir} 60 60)`);
    $('windDirText').textContent = `${windDirLabel(dir)} (${Math.round(dir)}°)`;
    $('windGustText').textContent = fmtWind(state.data.current.gusts ?? sample.wind * 1.3);
    $('visibilityText').textContent = `${(sample.visibility ?? 10).toFixed(1)} km`;
    $('cloudCoverText').textContent = `${Math.round(sample.cloud ?? 25)}%`;
    $('beaufortTag').textContent = beaufortLabel(sample.wind);

    const moon = getMoonPhase(new Date());
    $('moonGlyph').textContent = moon.glyph;
    $('moonPhaseName').textContent = moon.name;
    $('moonIllum').textContent = `${moon.illum}% illuminated`;

    // Outfit advisor
    const outfit = buildOutfitAdvice(sample, state.data.hourly.slice(idx), state.data.aqi.usAqi);
    $('outfitTempTag').textContent = `${t('feelsLike')} ${fmtTemp(sample.feels)}`;
    $('outfitLead').textContent = outfit.lead;
    $('outfitList').innerHTML = outfit.items
      .map((it) => `<div class="outfit-item"><div class="o-icon">${it.icon}</div><div><strong>${it.title}</strong><span>${it.sub}</span></div></div>`)
      .join('');

    document.querySelectorAll('.hour-pill').forEach((el, i) => el.classList.toggle('active', i === idx));
  }

  function renderActivities() {
    const acts = computeActivities(state.data.hourly, state.data.aqi.usAqi);
    $('activityGrid').innerHTML = acts
      .map((a) => {
        const cls = a.score >= 72 ? 'great' : a.score >= 48 ? 'ok' : 'poor';
        return `<article class="activity-tile">
          <div class="activity-top">
            <span class="activity-name"><span class="activity-emoji">${a.emoji}</span>${a.name}</span>
            <span class="score-pill ${cls}">${a.score}</span>
          </div>
          <div class="activity-window">${a.window}</div>
          <div class="activity-note">${a.note}</div>
        </article>`;
      })
      .join('');
  }

  function renderHourlyChartAndStrip() {
    const hourly = state.data.hourly;
    const svg = $('hourlySvg');
    const W = 760, H = 220, padL = 34, padR = 20, padT = 28, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const temps = hourly.map((h) => h.temp);
    const minT = Math.min(...temps) - 2;
    const maxT = Math.max(...temps) + 2;
    const spanT = Math.max(4, maxT - minT);

    const xAt = (i) => padL + (i / (hourly.length - 1)) * plotW;
    const yAt = (val) => padT + plotH - ((val - minT) / spanT) * plotH;

    const pts = hourly.map((h, i) => [xAt(i), yAt(h.temp)]);
    let lineD = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const xc = (pts[i - 1][0] + pts[i][0]) / 2;
      const yc = (pts[i - 1][1] + pts[i][1]) / 2;
      lineD += ` Q ${pts[i - 1][0]} ${pts[i - 1][1]} ${xc} ${yc}`;
    }
    const last = pts[pts.length - 1];
    lineD += ` T ${last[0]} ${last[1]}`;
    const areaD = `${lineD} L ${last[0]} ${padT + plotH} L ${pts[0][0]} ${padT + plotH} Z`;

    const barW = Math.max(8, (plotW / hourly.length) * 0.45);
    const rainBars = hourly
      .map((h, i) => {
        const bh = (h.rainProb / 100) * (plotH * 0.52);
        return `<rect x="${xAt(i) - barW / 2}" y="${padT + plotH - bh}" width="${barW}" height="${bh}" rx="3" fill="rgba(56,189,248,0.28)" />`;
      })
      .join('');

    const xLabels = hourly
      .map((h, i) => (i % 4 !== 0 && i !== hourly.length - 1 ? '' : `<text x="${xAt(i)}" y="${H - 10}" fill="rgba(226,232,240,0.68)" font-size="11" text-anchor="middle">${formatHourLabel(h.time, i)}</text>`))
      .join('');

    const markers = hourly
      .map((h, i) => {
        const cx = xAt(i), cy = yAt(h.temp);
        const showText = i % 4 === 0 || i === hourly.length - 1;
        return `${showText ? `<text x="${cx}" y="${cy - 10}" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">${fmtTemp(h.temp)}</text>` : ''}
          <circle cx="${cx}" cy="${cy}" r="${i === state.previewIdx ? 5.5 : 3}" fill="${i === state.previewIdx ? '#fde047' : '#38bdf8'}" stroke="#0f172a" stroke-width="1.5" />`;
      })
      .join('');

    svg.innerHTML = `
      <defs>
        <linearGradient id="tempLineGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#fb923c"/></linearGradient>
        <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(251,191,36,0.28)"/><stop offset="100%" stop-color="rgba(56,189,248,0.02)"/></linearGradient>
      </defs>
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="rgba(255,255,255,0.14)" />
      ${rainBars}<path d="${areaD}" fill="url(#tempAreaGrad)" /><path d="${lineD}" fill="none" stroke="url(#tempLineGrad)" stroke-width="3.2" stroke-linecap="round" />${markers}${xLabels}`;

    const tooltip = $('chartTooltip');
    svg.onmousemove = (e) => {
      const rect = svg.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * W;
      const idx = Math.round(Math.max(0, Math.min(1, (relX - padL) / plotW)) * (hourly.length - 1));
      const h = hourly[idx];
      tooltip.classList.remove('hidden');
      tooltip.style.left = `${((xAt(idx) / W) * 100).toFixed(1)}%`;
      tooltip.innerHTML = `<strong>${formatHourLabel(h.time, idx)}</strong> • ${fmtTemp(h.temp)}<br/>💧 ${h.rainProb}% • 💨 ${fmtWind(h.wind)}`;
    };
    svg.onmouseleave = () => tooltip.classList.add('hidden');
    svg.onclick = (e) => {
      const rect = svg.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / rect.width) * W;
      state.previewIdx = Math.round(Math.max(0, Math.min(1, (relX - padL) / plotW)) * (hourly.length - 1));
      renderHeroAndScrubber();
      renderHourlyChartAndStrip();
    };

    $('hourlyStrip').innerHTML = hourly
      .map((h, i) => `<button class="hour-pill${i === state.previewIdx ? ' active' : ''}" data-idx="${i}">
        <div class="h-time">${formatHourLabel(h.time, i)}</div>
        <div class="h-ico">${getEmojiForIcon(getWmo(h.code).icon, h.isDay)}</div>
        <div class="h-temp">${fmtTemp(h.temp)}</div>
        <div class="h-rain">💧 ${h.rainProb}%</div>
      </button>`)
      .join('');

    $('hourlyStrip').querySelectorAll('.hour-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.previewIdx = Number(btn.dataset.idx);
        renderHeroAndScrubber();
        renderHourlyChartAndStrip();
      });
    });
  }

  function renderAqi() {
    const aqi = state.data.aqi;
    const meta = getAqiMeta(aqi.usAqi);
    $('aqiValue').textContent = aqi.usAqi;
    $('aqiValue').style.color = meta.color;
    $('aqiBadge').textContent = meta.label;
    $('aqiBadge').style.color = meta.color;
    $('aqiAdvice').textContent = meta.advice;
    $('aqiMarker').style.left = `${Math.max(3, Math.min(97, (aqi.usAqi / 220) * 100))}%`;
    $('pm25').textContent = `${aqi.pm25} µg/m³`;
    $('pm10').textContent = `${aqi.pm10} µg/m³`;
    $('ozone').textContent = `${aqi.ozone} µg/m³`;
    $('no2').textContent = `${aqi.no2} µg/m³`;
  }

  function renderWeekly() {
    const days = state.data.daily;
    const gMin = Math.min(...days.map((d) => d.min));
    const gMax = Math.max(...days.map((d) => d.max));
    const span = Math.max(1, gMax - gMin);

    $('weeklyList').innerHTML = days
      .map((d, i) => {
        const dt = new Date(d.date + 'T12:00:00');
        const label =
          i === 0 ? t('today') : i === 1 ? t('tomorrow') : dt.toLocaleDateString(state.lang === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'short', day: 'numeric' });
        const left = ((d.min - gMin) / span) * 100;
        const width = Math.max(8, ((d.max - d.min) / span) * 100);
        return `<div class="week-row${i === 0 ? ' open' : ''}">
          <button class="week-summary" type="button">
            <span class="week-day">${label}</span>
            <span class="week-ico">${getEmojiForIcon(getWmo(d.code).icon, 1)}</span>
            <span class="week-rain">💧 ${d.rainProb}%</span>
            <div class="range-bar-wrap"><div class="range-track"><div class="range-fill" style="left:${left}%;width:${width}%"></div></div></div>
            <span class="week-temps"><span class="low">${fmtTemp(d.min)}</span>${fmtTemp(d.max)}</span>
          </button>
          <div class="week-extra">
            <div>${t('wind')}<strong>${fmtWind(d.windMax)}</strong></div>
            <div>${t('uvIndex')}<strong>${Math.round(d.uvMax)}</strong></div>
            <div>${t('sunrise')}<strong>${formatTimeShort(d.sunrise)}</strong></div>
            <div>${t('sunset')}<strong>${formatTimeShort(d.sunset)}</strong></div>
          </div>
        </div>`;
      })
      .join('');

    $('weeklyList').querySelectorAll('.week-summary').forEach((btn) => {
      btn.addEventListener('click', () => btn.parentElement.classList.toggle('open'));
    });
  }

  function renderSunArc() {
    const today = state.data.daily[0];
    const sr = Number(today.sunrise.slice(11, 13)) * 60 + Number(today.sunrise.slice(14, 16));
    const ss = Number(today.sunset.slice(11, 13)) * 60 + Number(today.sunset.slice(14, 16));
    const nowMin = Number(state.data.current.time.slice(11, 13)) * 60 + Number(state.data.current.time.slice(14, 16));
    const durMin = Math.max(1, ss - sr);
    const progress = Math.max(0, Math.min(1, (nowMin - sr) / durMin));

    const arcLen = Math.PI * 118;
    $('sunPathDone').style.strokeDasharray = `${arcLen}`;
    $('sunPathDone').style.strokeDashoffset = `${arcLen * (1 - progress)}`;

    const angle = Math.PI * (1 - progress);
    $('sunDot').setAttribute('cx', (140 + 118 * Math.cos(angle)).toFixed(1));
    $('sunDot').setAttribute('cy', (124 - 118 * Math.sin(angle)).toFixed(1));
    $('sunDot').style.opacity = nowMin >= sr && nowMin <= ss ? '1' : '0.35';

    $('sunriseTime').textContent = formatTimeShort(today.sunrise);
    $('sunsetTime').textContent = formatTimeShort(today.sunset);
    $('goldenTime').textContent = formatTimeShort(subtractMinutes(today.sunset, 45));
    $('daylightTag').textContent = `${Math.floor(durMin / 60)}h ${durMin % 60}m ${t('daylight')}`;

    const bn = state.lang === 'bn';
    if (nowMin < sr) $('sunNote').textContent = bn ? 'রাত চলছে — সূর্যোদয়ের পর নরম সোনালি আলো পাবেন।' : 'Pre-dawn calm — soft morning light arrives at sunrise.';
    else if (nowMin > ss) $('sunNote').textContent = bn ? 'সূর্য অস্ত গেছে — তারাময় রাত বা শহরের আলো উপভোগ করুন।' : 'After sunset — clear skies favor night photography.';
    else {
      const rem = ss - nowMin;
      $('sunNote').textContent = bn ? `সূর্যাস্তের আর ${Math.floor(rem / 60)} ঘণ্টা ${rem % 60} মিনিট বাকি।` : `${Math.floor(rem / 60)}h ${rem % 60}m of daylight remaining today.`;
    }
  }

  function renderAlerts() {
    $('ruleRainVal').value = String(state.rules.rain);
    $('ruleHeatVal').value = String(state.rules.heat);
    $('ruleAqiVal').value = String(state.rules.aqi);
    const hits = [];
    const peakRain = Math.max(...state.data.hourly.slice(0, 12).map((h) => h.rainProb));
    const maxFeels = Math.max(...state.data.hourly.slice(0, 12).map((h) => h.feels));
    if (peakRain >= state.rules.rain) hits.push(`🌧️ ${state.lang === 'bn' ? `পরের ১২ ঘণ্টায় বৃষ্টি ${peakRain}%` : `Rain peak ${peakRain}% in next 12h`}`);
    if (maxFeels >= state.rules.heat) hits.push(`🥵 ${state.lang === 'bn' ? `সর্বোচ্চ তাপ অনুভূতি ${fmtTemp(maxFeels)}` : `Peak feel ${fmtTemp(maxFeels)} today`}`);
    if (state.data.aqi.usAqi >= state.rules.aqi) hits.push(`😷 ${state.lang === 'bn' ? `বায়ুমান সতর্কতা: ${state.data.aqi.usAqi}` : `AQI Alert: ${state.data.aqi.usAqi}`}`);

    $('triggeredAlerts').innerHTML = hits.length
      ? hits.map((h) => `<span class="alert-chip">${h}</span>`).join('')
      : `<span class="alert-chip ok">✓ ${t('noAlertsNow')}</span>`;
  }

  function renderRecent() {
    const el = $('recentList');
    if (!state.recent.length) {
      el.innerHTML = `<p class="muted" style="font-size:0.8rem;margin:0">${state.lang === 'bn' ? 'এখনো কোনো সার্চ ইতিহাস নেই।' : 'Search or click the map to build history.'}</p>`;
      return;
    }
    el.innerHTML = state.recent
      .map((c, i) => `<button class="recent-item" data-ri="${i}"><strong>${c.name}</strong><span>${c.country || ''}</span></button>`)
      .join('');
    el.querySelectorAll('.recent-item').forEach((btn) => {
      btn.addEventListener('click', () => loadCity(state.recent[Number(btn.dataset.ri)]));
    });
  }

  function renderAll() {
    applyStaticI18n();
    renderCityChips();
    $('statusBadge').classList.toggle('offline', state.isDemo);
    $('statusText').textContent = state.isDemo ? t('demoMode') : t('live');
    if (!state.data) return;
    $('dailyStoryText').textContent = buildDailyStory(state.data);
    renderHeroAndScrubber();
    renderActivities();
    renderHourlyChartAndStrip();
    renderAqi();
    renderWeekly();
    renderSunArc();
    renderAlerts();
    renderRecent();
    initOrUpdateMap(state.activeCity);
  }

  function pushRecent(city) {
    state.recent = [city, ...state.recent.filter((c) => !(Math.abs(c.lat - city.lat) < 0.03 && Math.abs(c.lon - city.lon) < 0.03))].slice(0, 6);
    saveJson('skypulse_recent', state.recent);
  }

  async function loadCity(city) {
    state.activeCity = city;
    state.previewIdx = 0;
    pushRecent(city);
    renderCityChips();
    const { payload, isDemo } = await fetchCityWeather(city);
    state.data = payload;
    state.isDemo = isDemo;
    renderAll();
    if (state.soundOn) updateSoundscape();
  }

  // ============================================================
  // Search Bar UX (Instant, Multi-Source, Enter + Arrow Keys)
  // ============================================================
  let searchTimer;
  const searchInput = $('citySearch');
  const dropdown = $('searchResults');

  function renderDropdownItems(header, items, showEmpty = true) {
    state.searchItems = items;
    state.searchActiveIdx = -1;
    if (!items.length && showEmpty) {
      dropdown.innerHTML = `<div class="search-item"><span>${t('searchEmpty')}</span></div>`;
      dropdown.classList.remove('hidden');
      return;
    }
    dropdown.innerHTML =
      (header ? `<div class="search-section-label">${header}</div>` : '') +
      items
        .map(
          (r, i) => `
        <button class="search-item" type="button" data-si="${i}">
          <div><strong>${r.name}</strong>${r.source ? `<span class="source-tag">${r.source}</span>` : ''}</div>
          <span>${r.subtitle || r.country || ''}</span>
        </button>`
        )
        .join('');
    dropdown.querySelectorAll('.search-item[data-si]').forEach((btn) => {
      btn.addEventListener('click', () => chooseSearchResult(Number(btn.dataset.si)));
    });
    dropdown.classList.remove('hidden');
  }

  function chooseSearchResult(idx) {
    const r = state.searchItems[idx];
    if (!r) return;
    dropdown.classList.add('hidden');
    searchInput.value = '';
    loadCity({ name: r.name, country: r.country || r.subtitle || '', lat: r.lat, lon: r.lon, tz: r.tz || 'auto' });
  }

  async function executeSearch(selectFirstOnDone = false) {
    const q = searchInput.value.trim();
    if (!q) {
      const defaults = state.recent.length ? state.recent : PLACE_DIRECTORY.slice(0, 8);
      renderDropdownItems(state.recent.length ? t('recentHeader') : t('popularHeader'), defaults, false);
      return;
    }
    dropdown.innerHTML = `<div class="search-item"><span>${t('searching')}</span></div>`;
    dropdown.classList.remove('hidden');
    const results = await searchLocations(q);
    if (selectFirstOnDone && results.length) {
      state.searchItems = results;
      chooseSearchResult(0);
      return;
    }
    renderDropdownItems(t('resultsHeader'), results, true);
  }

  searchInput.addEventListener('focus', () => {
    if (!searchInput.value.trim()) executeSearch(false);
  });

  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const q = searchInput.value.trim();
    // Instant local matches while live APIs load!
    const instant = q ? matchLocalDirectory(q) : [];
    if (instant.length) renderDropdownItems(t('resultsHeader'), instant, false);
    searchTimer = setTimeout(() => executeSearch(false), 260);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && state.searchItems.length) {
      e.preventDefault();
      state.searchActiveIdx = (state.searchActiveIdx + 1) % state.searchItems.length;
    } else if (e.key === 'ArrowUp' && state.searchItems.length) {
      e.preventDefault();
      state.searchActiveIdx = (state.searchActiveIdx - 1 + state.searchItems.length) % state.searchItems.length;
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (state.searchActiveIdx >= 0 && state.searchItems[state.searchActiveIdx]) {
        chooseSearchResult(state.searchActiveIdx);
      } else {
        executeSearch(true);
      }
      return;
    } else if (e.key === 'Escape') {
      dropdown.classList.add('hidden');
      return;
    } else {
      return;
    }
    dropdown.querySelectorAll('.search-item[data-si]').forEach((el, i) => el.classList.toggle('active-opt', i === state.searchActiveIdx));
  });

  $('searchGoBtn').addEventListener('click', () => executeSearch(true));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) dropdown.classList.add('hidden');
  });

  // Geolocation
  $('geoBtn').addEventListener('click', () => {
    if (!navigator.geolocation) return showToast(t('geoError'));
    showToast(t('geoLoading'));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        const place = await reverseGeocode(lat, lon);
        loadCity({ name: place.name, country: place.country, lat, lon, tz: 'auto' });
      },
      () => {
        showToast(t('geoError'));
        $('mapSection').scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      { timeout: 8000 }
    );
  });

  // Alert Rules & Browser Notifications
  ['ruleRainVal', 'ruleHeatVal', 'ruleAqiVal'].forEach((id) => {
    $(id).addEventListener('change', () => {
      state.rules = {
        rain: Number($('ruleRainVal').value),
        heat: Number($('ruleHeatVal').value),
        aqi: Number($('ruleAqiVal').value),
      };
      saveJson('skypulse_rules', state.rules);
      renderAlerts();
      renderHeroAndScrubber();
    });
  });

  $('notifyBtn').addEventListener('click', async () => {
    if (typeof Notification === 'undefined') return showToast('Notifications not supported in this browser');
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      $('notifyBtn').textContent = t('notifyActive');
      new Notification(`SkyPulse — ${state.activeCity.name}`, {
        body: buildDailyStory(state.data),
      });
    } else {
      showToast('Notification permission denied');
    }
  });

  $('clearRecentBtn').addEventListener('click', () => {
    state.recent = [];
    saveJson('skypulse_recent', []);
    renderRecent();
  });

  // Pin / Scrubber / Language / Unit
  $('pinBtn').addEventListener('click', () => {
    const idx = state.pinned.findIndex((c) => Math.abs(c.lat - state.activeCity.lat) < 0.02 && Math.abs(c.lon - state.activeCity.lon) < 0.02);
    if (idx >= 0) {
      if (state.pinned.length === 1) return;
      state.pinned.splice(idx, 1);
      showToast(t('unpinnedMsg'));
    } else {
      state.pinned.unshift(state.activeCity);
      showToast(t('pinnedMsg'));
    }
    saveJson('skypulse_pinned', state.pinned.slice(0, 12));
    renderCityChips();
  });

  $('timeScrubber').addEventListener('input', (e) => {
    state.previewIdx = Number(e.target.value);
    renderHeroAndScrubber();
    document.querySelectorAll('.hour-pill').forEach((el, i) => el.classList.toggle('active', i === state.previewIdx));
  });

  $('resetTimeBtn').addEventListener('click', () => {
    state.previewIdx = 0;
    renderHeroAndScrubber();
    renderHourlyChartAndStrip();
  });

  $('langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    localStorage.setItem('skypulse_lang', state.lang);
    renderAll();
  });

  $('unitBtn').addEventListener('click', () => {
    state.unit = state.unit === 'C' ? 'F' : 'C';
    localStorage.setItem('skypulse_unit', state.unit);
    renderAll();
  });

  // ============================================================
  // Compare Two Cities Modal (Now Supports Searching ANY City!)
  // ============================================================
  let comparePool = [];
  function openCompare() {
    comparePool = [...state.pinned];
    if (!comparePool.some((c) => c.name === state.activeCity.name)) comparePool.unshift(state.activeCity);
    PLACE_DIRECTORY.slice(0, 16).forEach((p) => {
      if (!comparePool.some((c) => Math.abs(c.lat - p.lat) < 0.05 && Math.abs(c.lon - p.lon) < 0.05)) comparePool.push(p);
    });
    fillCompareSelects();
    $('compareCityA').value = '0';
    $('compareCityB').value = comparePool.length > 1 ? '1' : '0';
    $('compareModal').classList.remove('hidden');
    updateCompare();
  }

  function fillCompareSelects() {
    const opts = comparePool.map((c, i) => `<option value="${i}">${c.name} (${c.country})</option>`).join('');
    const prevA = $('compareCityA').value;
    const prevB = $('compareCityB').value;
    $('compareCityA').innerHTML = opts;
    $('compareCityB').innerHTML = opts;
    if (prevA) $('compareCityA').value = prevA;
    if (prevB) $('compareCityB').value = prevB;
  }

  async function loadCustomCompareB() {
    const q = $('compareSearchInput').value.trim();
    if (!q) return;
    const res = await searchLocations(q);
    if (!res.length) return showToast(t('searchEmpty'));
    const pick = res[0];
    comparePool.push(pick);
    fillCompareSelects();
    $('compareCityB').value = String(comparePool.length - 1);
    $('compareSearchInput').value = '';
    updateCompare();
  }

  async function updateCompare() {
    const cityA = comparePool[Number($('compareCityA').value)] || state.activeCity;
    const cityB = comparePool[Number($('compareCityB').value)] || comparePool[0];
    $('compareBody').innerHTML = `<p class="muted" style="text-align:center">Loading live comparison...</p>`;
    const [resA, resB] = await Promise.all([fetchCityWeather(cityA), fetchCityWeather(cityB)]);
    const a = resA.payload, b = resB.payload;
    const cA = calcComfort(a.current.feels, a.current.humidity, a.current.wind, a.current.uv, a.current.rainProb, a.aqi.usAqi);
    const cB = calcComfort(b.current.feels, b.current.humidity, b.current.wind, b.current.uv, b.current.rainProb, b.aqi.usAqi);

    const row = (label, vA, vB, winA, winB) =>
      `<div class="compare-row"><strong class="${winA ? 'win' : ''}">${vA}</strong><span>${label}</span><strong class="${winB ? 'win' : ''}">${vB}</strong></div>`;

    $('compareBody').innerHTML = `
      <div class="compare-hero">
        <div class="compare-card">
          <h3>${cityA.name}</h3>
          <div class="big-temp">${getEmojiForIcon(getWmo(a.current.code).icon, a.current.isDay)} ${fmtTemp(a.current.temp)}</div>
          <div class="muted">${state.lang === 'bn' ? getWmo(a.current.code).bn : getWmo(a.current.code).en}</div>
          ${cA >= cB ? `<span class="compare-winner">★ ${t('comfortWinner')}</span>` : ''}
        </div>
        <div class="compare-card">
          <h3>${cityB.name}</h3>
          <div class="big-temp">${getEmojiForIcon(getWmo(b.current.code).icon, b.current.isDay)} ${fmtTemp(b.current.temp)}</div>
          <div class="muted">${state.lang === 'bn' ? getWmo(b.current.code).bn : getWmo(b.current.code).en}</div>
          ${cB > cA ? `<span class="compare-winner">★ ${t('comfortWinner')}</span>` : ''}
        </div>
      </div>
      <div class="compare-rows">
        ${row(t('comfortTitle'), `${cA}/100`, `${cB}/100`, cA > cB, cB > cA)}
        ${row(t('feelsLike'), fmtTemp(a.current.feels), fmtTemp(b.current.feels), false, false)}
        ${row(t('rainChance'), `${a.current.rainProb}%`, `${b.current.rainProb}%`, a.current.rainProb < b.current.rainProb, b.current.rainProb < a.current.rainProb)}
        ${row(t('humidity'), `${a.current.humidity}%`, `${b.current.humidity}%`, a.current.humidity < b.current.humidity, b.current.humidity < a.current.humidity)}
        ${row(t('wind'), fmtWind(a.current.wind), fmtWind(b.current.wind), false, false)}
        ${row('US AQI', `${a.aqi.usAqi}`, `${b.aqi.usAqi}`, a.aqi.usAqi < b.aqi.usAqi, b.aqi.usAqi < a.aqi.usAqi)}
      </div>`;
  }

  $('compareBtn').addEventListener('click', openCompare);
  $('closeCompareBtn').addEventListener('click', () => $('compareModal').classList.add('hidden'));
  $('compareBackdrop').addEventListener('click', () => $('compareModal').classList.add('hidden'));
  $('compareCityA').addEventListener('change', updateCompare);
  $('compareCityB').addEventListener('change', updateCompare);
  $('compareSearchBtn').addEventListener('click', loadCustomCompareB);
  $('compareSearchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      loadCustomCompareB();
    }
  });

  // ============================================================
  // Weather Snapshot PNG Generator
  // ============================================================
  $('snapshotBtn').addEventListener('click', () => {
    if (!state.data) return;
    const sample = state.previewIdx === 0 ? state.data.current : state.data.hourly[state.previewIdx];
    const wmo = getWmo(sample.code);
    const score = calcComfort(sample.feels, sample.humidity, sample.wind, sample.uv, sample.rainProb, state.data.aqi.usAqi);
    const c = document.createElement('canvas');
    c.width = 960; c.height = 540;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, '#0f2027'); grad.addColorStop(0.5, '#203a43'); grad.addColorStop(1, '#2c5364');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(44, 44, 872, 452, 28); ctx.fill();
    ctx.fillStyle = '#7dd3fc'; ctx.font = '700 22px system-ui, sans-serif'; ctx.fillText('SKYPULSE WEATHER SNAPSHOT', 84, 102);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 58px system-ui, sans-serif'; ctx.fillText(state.activeCity.name, 84, 178);
    ctx.fillStyle = 'rgba(226,232,240,0.8)'; ctx.font = '500 24px system-ui, sans-serif'; ctx.fillText(`${state.activeCity.country}  •  ${wmo.en}`, 84, 218);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 124px system-ui, sans-serif'; ctx.fillText(`${cToDisplay(sample.temp)}°${state.unit}`, 84, 360);
    [['Feels Like', fmtTemp(sample.feels)], ['Rain Risk', `${sample.rainProb}%`], ['Humidity', `${Math.round(sample.humidity)}%`], ['Comfort', `${score}/100`], ['US AQI', `${state.data.aqi.usAqi}`]].forEach(([k, v], i) => {
      const px = 84 + i * 160;
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(px, 398, 144, 68, 14); ctx.fill();
      ctx.fillStyle = 'rgba(226,232,240,0.75)'; ctx.font = '600 14px system-ui, sans-serif'; ctx.fillText(k, px + 14, 422);
      ctx.fillStyle = '#ffffff'; ctx.font = '800 22px system-ui, sans-serif'; ctx.fillText(v, px + 14, 450);
    });
    const link = document.createElement('a');
    link.download = `SkyPulse-${state.activeCity.name.replace(/\s+/g, '-')}.png`;
    link.href = c.toDataURL('image/png');
    link.click();
    showToast(t('snapshotSaved'));
  });

  // ============================================================
  // Ambient Procedural Soundscape (Web Audio API)
  // ============================================================
  let audioCtx = null, soundNodes = null;
  function stopSoundscape() {
    if (soundNodes) {
      try { soundNodes.src?.stop(); } catch (_) {}
      soundNodes.gain?.disconnect();
      soundNodes = null;
    }
  }
  function updateSoundscape() {
    stopSoundscape();
    if (!state.soundOn) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const len = audioCtx.sampleRate * 3;
    const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.5;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    const mood = state.skyMood;
    if (mood === 'rain' || mood === 'storm') {
      filter.type = 'bandpass'; filter.frequency.value = mood === 'storm' ? 950 : 1200; filter.Q.value = 0.6;
      gain.gain.value = mood === 'storm' ? 0.16 : 0.11;
    } else {
      filter.type = 'lowpass'; filter.frequency.value = mood === 'cloudy' || mood === 'fog' ? 380 : 260;
      gain.gain.value = 0.07;
    }
    src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination); src.start();
    soundNodes = { src, gain, filter };
  }
  $('soundBtn').addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    $('soundBtn').setAttribute('aria-pressed', String(state.soundOn));
    if (state.soundOn) { updateSoundscape(); showToast(t('soundOn')); }
    else { stopSoundscape(); showToast(t('soundOff')); }
  });

  // ============================================================
  // Dynamic Living Sky Canvas
  // ============================================================
  const canvas = $('skyCanvas');
  const ctx = canvas.getContext('2d');
  let cw = 0, ch = 0, flashAlpha = 0;
  const stars = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random() * 0.72, r: 0.7 + Math.random() * 1.6, phase: Math.random() * Math.PI * 2, speed: 0.008 + Math.random() * 0.02 }));
  const drops = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), len: 10 + Math.random() * 18, speed: 0.015 + Math.random() * 0.022 }));
  const flakes = Array.from({ length: 85 }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3, speed: 0.0014 + Math.random() * 0.0025, drift: (Math.random() - 0.5) * 0.0012 }));
  const clouds = Array.from({ length: 7 }, (_, i) => ({ x: i * 0.2, y: 0.08 + (i % 3) * 0.14, w: 220 + (i % 4) * 90, h: 70 + (i % 3) * 28, speed: 0.00018 + (i % 3) * 0.00009 }));
  function resizeCanvas() {
    cw = canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
    ch = canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function animateSky() {
    ctx.clearRect(0, 0, cw, ch);
    const mood = state.skyMood;
    if (mood === 'night' || mood === 'storm') {
      stars.forEach((s) => {
        s.phase += s.speed;
        const alpha = (mood === 'storm' ? 0.2 : 0.7) * (0.45 + 0.55 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
        ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (mood === 'clear-day' || mood === 'golden') {
      const gx = mood === 'golden' ? cw * 0.78 : cw * 0.82;
      const gy = mood === 'golden' ? ch * 0.42 : ch * 0.16;
      const r = Math.max(cw, ch) * 0.34;
      const g = ctx.createRadialGradient(gx, gy, r * 0.04, gx, gy, r);
      if (mood === 'golden') {
        g.addColorStop(0, 'rgba(253, 224, 71, 0.45)'); g.addColorStop(0.45, 'rgba(251, 146, 60, 0.18)'); g.addColorStop(1, 'rgba(251, 146, 60, 0)');
      } else {
        g.addColorStop(0, 'rgba(254, 249, 195, 0.42)'); g.addColorStop(0.5, 'rgba(125, 211, 252, 0.14)'); g.addColorStop(1, 'rgba(125, 211, 252, 0)');
      }
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    }
    if (mood === 'cloudy' || mood === 'rain' || mood === 'storm' || mood === 'fog' || mood === 'snow') {
      const op = mood === 'fog' ? 0.16 : mood === 'storm' ? 0.14 : 0.1;
      clouds.forEach((cl) => {
        cl.x += cl.speed; if (cl.x > 1.25) cl.x = -0.25;
        const px = cl.x * cw, py = cl.y * ch;
        const cg = ctx.createRadialGradient(px, py, 20, px, py, cl.w);
        cg.addColorStop(0, `rgba(226, 232, 240, ${op})`); cg.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(px, py, cl.w, cl.h, 0, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (mood === 'rain' || mood === 'storm') {
      ctx.strokeStyle = mood === 'storm' ? 'rgba(186,230,253,0.42)' : 'rgba(125,211,252,0.34)';
      ctx.lineWidth = mood === 'storm' ? 1.8 : 1.3;
      ctx.beginPath();
      const count = mood === 'storm' ? drops.length : 100;
      for (let i = 0; i < count; i++) {
        const d = drops[i]; d.y += d.speed; d.x -= d.speed * 0.18;
        if (d.y > 1.05) { d.y = -0.05; d.x = Math.random() * 1.15; }
        ctx.moveTo(d.x * cw, d.y * ch); ctx.lineTo(d.x * cw - d.len * 0.25, d.y * ch + d.len);
      }
      ctx.stroke();
      if (mood === 'storm') {
        if (Math.random() < 0.004) flashAlpha = 0.28;
        if (flashAlpha > 0.01) { ctx.fillStyle = `rgba(241,245,249,${flashAlpha})`; ctx.fillRect(0, 0, cw, ch); flashAlpha *= 0.86; }
      }
    }
    if (mood === 'snow') {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      flakes.forEach((f) => {
        f.y += f.speed; f.x += f.drift;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0;
        ctx.beginPath(); ctx.arc(f.x * cw, f.y * ch, f.r, 0, Math.PI * 2); ctx.fill();
      });
    }
    requestAnimationFrame(animateSky);
  }
  animateSky();

  // Boot app
  loadCity(state.activeCity);
})();
