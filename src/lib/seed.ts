import { addDays, isoDay } from "./format";
import { hotelAmount, nightsBetween } from "./logic";
import type {
  Bi,
  BookingStatus,
  Customer,
  DB,
  FoodOrder,
  HotelBooking,
  OrderStatus,
  PayMethod,
  PayStatus,
  TourBooking,
} from "./types";

const b = (en: string, mr: string): Bi => ({ en, mr });
const PH = "+91 00000 00000"; // placeholder until real contact details are provided
const MAIL = "info@example.com";

/** All starting data is sample data for the demo. Built lazily (never at module scope). */
export function buildSeed(): DB {
  const now = new Date();
  const today = isoDay(now);
  let s = 20261229;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  const pickOne = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)] as T;
  const daysAgoIso = (d: number, h = 10) => {
    const t = new Date(now.getTime() - d * 86_400_000);
    t.setUTCHours(h, Math.floor(rnd() * 60), 0, 0);
    return t.toISOString();
  };

  const people = [
    "Aarav Kulkarni", "Sneha Patil", "Rohan Deshmukh", "Priya Joshi", "Amit Shinde", "Neha Pawar",
    "Sagar More", "Pooja Jadhav", "Kiran Bhosale", "Anjali Gaikwad", "Vikram Chavan", "Meera Sawant",
    "Omkar Thorat", "Rutuja Kale",
  ];
  const customers: Customer[] = people.map((name, i) => ({
    id: "c" + (i + 1),
    name,
    mobile: "90000000" + String(i + 1).padStart(2, "0"),
    email: name.toLowerCase().replace(" ", ".") + "@example.com",
    createdAt: daysAgoIso(340 - i * 22),
  }));
  const person = () => {
    const c = pickOne(customers);
    return { name: c.name, mobile: c.mobile, email: c.email };
  };
  const methods: PayMethod[] = ["cash", "upi", "upi", "online"];
  const pay = (age: number, cancelled: boolean, pending: boolean) => {
    const payMethod = pickOne(methods);
    let payStatus: PayStatus = payMethod === "cash" ? (pending ? "pending" : "paid") : "paid";
    if (cancelled) payStatus = payMethod === "cash" ? "pending" : age > 6 ? "refunded" : "refund-pending";
    return { payMethod, payStatus, txnId: payMethod === "cash" && payStatus === "pending" ? "" : "DEMOTXN" + Math.floor(rnd() * 9e7 + 1e7) };
  };
  const age = () => Math.floor(Math.pow(rnd(), 1.6) * 340);

  const rooms: DB["rooms"] = [
    { id: "r1", hotelId: "h1", name: b("Deluxe Valley View Room", "डिलक्स व्हॅली व्ह्यू रूम"), price: 2200, capacity: 2, total: 3, available: true, image: "img:room1" },
    { id: "r2", hotelId: "h1", name: b("Family Room", "फॅमिली रूम"), price: 3200, capacity: 4, total: 2, available: true, image: "img:room2" },
    { id: "r3", hotelId: "h2", name: b("Eco Cottage", "इको कॉटेज"), price: 2800, capacity: 2, total: 4, available: true, image: "img:room1" },
    { id: "r4", hotelId: "h2", name: b("Family Cottage", "फॅमिली कॉटेज"), price: 4200, capacity: 5, total: 2, available: true, image: "img:room2" },
    { id: "r5", hotelId: "h3", name: b("Farm View Room", "शेत दर्शन रूम"), price: 1600, capacity: 2, total: 3, available: true, image: "img:room1" },
    { id: "r6", hotelId: "h3", name: b("Group Dormitory", "ग्रुप डॉर्मिटरी"), price: 3500, capacity: 8, total: 1, available: true, image: "img:room2" },
    { id: "r7", hotelId: "h4", name: b("Standard Room", "स्टँडर्ड रूम"), price: 1400, capacity: 2, total: 4, available: true, image: "img:room1" },
    { id: "r8", hotelId: "h4", name: b("Courtyard Family Room", "अंगण फॅमिली रूम"), price: 2400, capacity: 4, total: 1, available: false, image: "img:room2" },
    { id: "r9", hotelId: "h5", name: b("Standard Room", "स्टँडर्ड रूम"), price: 1500, capacity: 2, total: 2, available: true, image: "img:room1" },
  ];

  const hotelBookings: HotelBooking[] = Array.from({ length: 46 }, (_, i) => {
    const room = pickOne(rooms.filter((r) => r.hotelId !== "h5"));
    const a = age();
    const start = addDays(today, -a + 3 + Math.floor(rnd() * 12));
    const nights = 1 + Math.floor(rnd() * 3);
    const end = addDays(start, nights);
    const r = rnd();
    const status: BookingStatus =
      a < 4 ? (r < 0.7 ? "pending" : "confirmed") : end < today ? (r < 0.78 ? "completed" : r < 0.92 ? "cancelled" : "rejected") : r < 0.8 ? "confirmed" : "cancelled";
    const off = status === "cancelled" || status === "rejected";
    return {
      id: "HB-" + (1001 + i),
      hotelId: room.hotelId,
      roomId: room.id,
      customer: person(),
      checkIn: start,
      checkOut: end,
      guests: 1 + Math.floor(rnd() * room.capacity),
      rooms: 1,
      amount: hotelAmount(room.price, nightsBetween(start, end), 1),
      status,
      ...pay(a, off, status === "pending"),
      createdAt: daysAgoIso(a, 9 + Math.floor(rnd() * 9)),
      note: "",
    };
  });

  const foods: DB["foods"] = [
    { id: "f1", vendorId: "v1", name: b("Gavran Maharashtrian Thali", "गावरान महाराष्ट्रीयन थाळी"), category: "thali", description: b("Jowar bhakri, pithla, bharit, varan-bhat, thecha, koshimbir, papad and taak — a complete village meal cooked on a wood fire.", "ज्वारीची भाकरी, पिठलं, भरीत, वरण-भात, ठेचा, कोशिंबीर, पापड आणि ताक — चुलीवर बनवलेलं परिपूर्ण गावरान जेवण."), price: 220, image: "img:thali", available: true, rating: 4.8 },
    { id: "f2", vendorId: "v1", name: b("Pithla Bhakri", "पिठलं भाकरी"), category: "pithla", description: b("Soft gram-flour pithla tempered with garlic and green chilli, served with two hot bhakris, onion and thecha.", "लसूण-मिरचीची फोडणी दिलेलं मऊ पिठलं, दोन गरम भाकऱ्या, कांदा आणि ठेच्यासोबत."), price: 120, image: "img:pithla", available: true, rating: 4.7 },
    { id: "f3", vendorId: "v1", name: b("Zunka Bhakri", "झुणका भाकर"), category: "zunka", description: b("Dry, spicy zunka with onions and coriander, paired with bajra bhakri — the classic farmer's lunch.", "कांदा-कोथिंबीर घातलेला सुका, झणझणीत झुणका आणि बाजरीची भाकरी — शेतकऱ्याची पारंपरिक न्याहारी."), price: 110, image: "img:zunka", available: true, rating: 4.6 },
    { id: "f4", vendorId: "v1", name: b("Hirvi Mirchi Thecha", "हिरव्या मिरचीचा ठेचा"), category: "thecha", description: b("Stone-pounded green chilli, garlic and peanut thecha. Fiery, fresh and made to order.", "खलबत्त्यात कुटलेला हिरवी मिरची, लसूण आणि शेंगदाण्याचा ठेचा. झणझणीत आणि ताजा."), price: 40, image: "img:thecha", available: true, rating: 4.5 },
    { id: "f5", vendorId: "v2", name: b("Special Shetkari Thali", "स्पेशल शेतकरी थाळी"), category: "thali", description: b("A generous farmer-style thali with two sabzis, usal, bhakri, rice, kadhi and a homemade sweet.", "दोन भाज्या, उसळ, भाकरी, भात, कढी आणि घरगुती गोड पदार्थ असलेली भरपेट शेतकरी थाळी."), price: 260, image: "img:thali", available: true, rating: 4.6 },
    { id: "f6", vendorId: "v2", name: b("Kanda Bhaji & Cutting Chai", "कांदा भजी आणि कटिंग चहा"), category: "snacks", description: b("Crisp onion fritters with fried chillies and a hot cutting chai — best enjoyed in the monsoon mist.", "कुरकुरीत कांदा भजी, तळलेल्या मिरच्या आणि गरम कटिंग चहा — पावसाळ्यातल्या धुक्यात खास."), price: 60, image: "img:snacks", available: true, rating: 4.7 },
    { id: "f7", vendorId: "v2", name: b("Pithla Bhakri Combo", "पिठलं भाकरी कॉम्बो"), category: "pithla", description: b("Pithla, three bhakris, thecha, onion and a glass of buttermilk for hungry trekkers.", "पिठलं, तीन भाकऱ्या, ठेचा, कांदा आणि ताक — भुकेल्या ट्रेकर्ससाठी."), price: 150, image: "img:pithla", available: true, rating: 4.4 },
    { id: "f8", vendorId: "v3", name: b("Kairi Lonche (Mango Pickle, 250 g)", "कैरीचं लोणचं (२५० ग्रॅ)"), category: "pickles", description: b("Sun-cured raw mango pickle made in small batches with homemade masala.", "घरगुती मसाल्यात मुरवलेलं, उन्हात वाळवलेलं कैरीचं लोणचं."), price: 150, image: "img:pickle", available: true, rating: 4.8 },
    { id: "f9", vendorId: "v3", name: b("Limbu Lonche (Lemon Pickle, 250 g)", "लिंबाचं लोणचं (२५० ग्रॅ)"), category: "pickles", description: b("Sweet and tangy lemon pickle, matured for weeks in ceramic barnis.", "चिनी मातीच्या बरणीत आठवडे मुरवलेलं आंबट-गोड लिंबाचं लोणचं."), price: 130, image: "img:pickle", available: true, rating: 4.5 },
    { id: "f10", vendorId: "v3", name: b("Puran Poli (2 pieces)", "पुरणपोळी (२ नग)"), category: "sweets", description: b("Soft puran poli filled with chana dal and jaggery, served with a spoon of ghee.", "चणाडाळ आणि गुळाचं पुरण भरलेली मऊ पुरणपोळी, तुपासोबत."), price: 90, image: "img:sweets", available: true, rating: 4.9 },
    { id: "f11", vendorId: "v3", name: b("Ukadiche Modak (5 pieces)", "उकडीचे मोदक (५ नग)"), category: "sweets", description: b("Steamed rice-flour modak with fresh coconut and jaggery filling.", "ओलं खोबरं आणि गुळाचं सारण भरलेले वाफवलेले तांदळाच्या पिठाचे मोदक."), price: 150, image: "img:sweets", available: false, rating: 4.7 },
    { id: "f12", vendorId: "v1", name: b("Solkadhi", "सोलकढी"), category: "beverages", description: b("Cooling kokum and coconut milk drink with a hint of garlic and coriander.", "कोकम आणि नारळाच्या दुधाची थंडगार सोलकढी, लसूण-कोथिंबिरीच्या स्वादासह."), price: 40, image: "img:beverage", available: true, rating: 4.6 },
    { id: "f13", vendorId: "v1", name: b("Masala Taak", "मसाला ताक"), category: "beverages", description: b("Fresh churned buttermilk with roasted cumin, ginger and coriander.", "भाजलेलं जिरं, आलं आणि कोथिंबीर घातलेलं ताजं घुसळलेलं ताक."), price: 30, image: "img:beverage", available: true, rating: 4.4 },
    { id: "f14", vendorId: "v2", name: b("Zunka Bhakri Thecha Plate", "झुणका भाकर ठेचा प्लेट"), category: "zunka", description: b("Zunka, two bhakris and red chilli thecha packed for the trail.", "झुणका, दोन भाकऱ्या आणि लाल मिरचीचा ठेचा — ट्रेकसाठी पार्सल."), price: 120, image: "img:zunka", available: true, rating: 4.3 },
    { id: "f15", vendorId: "v3", name: b("Lasun Thecha Jar (150 g)", "लसूण ठेचा बरणी (१५० ग्रॅ)"), category: "thecha", description: b("Dry garlic and red chilli thecha that travels well — take the taste of the village home.", "प्रवासात टिकणारा सुका लसूण-लाल मिरचीचा ठेचा — गावाची चव घरी न्या."), price: 110, image: "img:thecha", available: true, rating: 4.5 },
    { id: "f16", vendorId: "v4", name: b("Misal Pav", "मिसळ पाव"), category: "snacks", description: b("Spicy sprouted-moth misal topped with farsan, served with pav.", "फरसाण घातलेली झणझणीत मटकीची मिसळ, पावासोबत."), price: 80, image: "img:snacks", available: true, rating: 4.2 },
  ];

  const foodStatuses: OrderStatus[] = ["delivered", "delivered", "delivered", "delivered", "cancelled", "delivered"];
  const foodOrders: FoodOrder[] = Array.from({ length: 64 }, (_, i) => {
    const vendorId = pickOne(["v1", "v1", "v2", "v3"] as const);
    const menu = foods.filter((f) => f.vendorId === vendorId);
    const n = 1 + Math.floor(rnd() * 3);
    const items = Array.from({ length: n }, () => pickOne(menu))
      .filter((f, idx, arr) => arr.findIndex((x) => x.id === f.id) === idx)
      .map((f) => ({ foodId: f.id, name: f.name.en, qty: 1 + Math.floor(rnd() * 3), price: f.price }));
    const a = age();
    const status: OrderStatus = a < 2 ? pickOne(["pending", "accepted", "preparing", "ready"] as const) : pickOne(foodStatuses);
    const mode = rnd() < 0.7 ? ("pickup" as const) : ("delivery" as const);
    return {
      id: "FO-" + (2001 + i),
      vendorId,
      items,
      customer: person(),
      mode,
      address: mode === "delivery" ? "Homestay, Ghatghar village (sample address)" : "",
      amount: items.reduce((t, x) => t + x.qty * x.price, 0) + (mode === "delivery" ? 40 : 0),
      status,
      ...pay(a, status === "cancelled", status === "pending"),
      createdAt: daysAgoIso(a, 8 + Math.floor(rnd() * 11)),
      note: "",
    };
  });

  const weekends = [3, 4, 10, 11, 17, 18, 24, 25, 31, 38].map((d) => addDays(today, d));
  const packages: DB["packages"] = [
    { id: "p1", name: b("Naneghat Trek Experience", "नाणेघाट ट्रेक अनुभव"), description: b("Climb the ancient stone-stepped trade route from the base village to the Naneghat pass with a local guide. See the caves, the stone toll pot and the famous thumb-shaped pinnacle, then relax over a village lunch.", "स्थानिक मार्गदर्शकासोबत पायथ्याच्या गावातून प्राचीन दगडी पायऱ्यांच्या व्यापारी मार्गाने नाणेघाटाची चढाई करा. लेणी, दगडी रांजण आणि प्रसिद्ध नानाचा अंगठा पाहा आणि गावरान जेवणाचा आस्वाद घ्या."), images: ["img:trek", "img:pass", "img:traderoute"], duration: b("1 day (about 6–7 hours)", "१ दिवस (सुमारे ६–७ तास)"), difficulty: "moderate", price: 899, maxGroup: 25, activities: b("Guided trek on the ancient route\nVisit to Naneghat caves and stone pot\nValley viewpoints\nVillage-style lunch\nFirst-aid support", "प्राचीन मार्गावर मार्गदर्शित ट्रेक\nनाणेघाट लेणी व दगडी रांजण भेट\nदरीचे व्ह्यू पॉइंट\nगावरान जेवण\nप्रथमोपचार सुविधा"), meetingPoint: b("Naneghat base village parking (exact point shared on confirmation)", "नाणेघाट पायथा गाव पार्किंग (नेमके ठिकाण बुकिंगनंतर कळवले जाईल)"), dates: weekends.slice(0, 8), active: true },
    { id: "p2", name: b("Jivdhan Fort Trek", "जीवधन किल्ला ट्रेक"), description: b("A thrilling climb to Jivdhan fort with rock-cut steps, old granaries and a close view of the Vanarlingi pinnacle. For fit trekkers with some experience.", "कातळात कोरलेल्या पायऱ्या, जुनी धान्यकोठारे आणि वानरलिंगी सुळक्याचे जवळून दर्शन घडवणारी जीवधन किल्ल्याची थरारक चढाई. थोडा अनुभव असलेल्या ट्रेकर्ससाठी."), images: ["img:jivdhan", "img:trek", "img:viewpoint"], duration: b("1 day (about 7–8 hours)", "१ दिवस (सुमारे ७–८ तास)"), difficulty: "hard", price: 1199, maxGroup: 15, activities: b("Guided fort trek with safety ropes on steep patches\nFort history walk\nPacked breakfast and lunch\nVanarlingi pinnacle viewpoint", "अवघड टप्प्यांवर दोरासह मार्गदर्शित ट्रेक\nकिल्ल्याचा इतिहास फेरी\nपॅक केलेली न्याहारी व जेवण\nवानरलिंगी सुळका व्ह्यू पॉइंट"), meetingPoint: b("Ghatghar village square", "घाटघर गाव चौक"), dates: weekends.slice(1, 9), active: true },
    { id: "p3", name: b("Sahyadri Nature Walk", "सह्याद्री निसर्ग भ्रमंती"), description: b("An easy guided walk through forest trails and plateau meadows. Learn about local trees, birds, wildflowers and medicinal plants from a village naturalist.", "जंगलवाटा आणि पठारावरील कुरणांमधून सोपी मार्गदर्शित भ्रमंती. गावातील निसर्ग अभ्यासकाकडून स्थानिक झाडे, पक्षी, रानफुले आणि औषधी वनस्पतींची माहिती घ्या."), images: ["img:naturewalk", "img:viewpoint"], duration: b("3 hours", "३ तास"), difficulty: "easy", price: 499, maxGroup: 20, activities: b("Guided forest walk\nBird and wildflower spotting\nLocal herbal tea\nSuitable for children and seniors", "मार्गदर्शित जंगल भ्रमंती\nपक्षी व रानफुले निरीक्षण\nस्थानिक वनौषधी चहा\nलहान मुले व ज्येष्ठांसाठी योग्य"), meetingPoint: b("Naneghat plateau information point", "नाणेघाट पठार माहिती केंद्र"), dates: weekends, active: true },
    { id: "p4", name: b("Village Cultural Experience", "ग्राम संस्कृती अनुभव"), description: b("Spend an afternoon and evening with village families: try your hand at farming, grind grain on a jata, cook bhakri on a chulha and enjoy folk songs under the stars.", "गावातील कुटुंबांसोबत दुपार आणि संध्याकाळ घालवा: शेतीकाम करून पाहा, जात्यावर दळा, चुलीवर भाकरी थापा आणि चांदण्यात लोकगीतांचा आनंद घ्या."), images: ["img:culture", "img:farming", "img:village"], duration: b("Half day (2 pm – 9 pm)", "अर्धा दिवस (दुपारी २ – रात्री ९)"), difficulty: "easy", price: 799, maxGroup: 30, activities: b("Farm visit and hands-on farming\nTraditional cooking on a chulha\nBullock cart ride\nFolk music evening\nVillage dinner", "शेत भेट व प्रत्यक्ष शेतीकाम\nचुलीवरचा पारंपरिक स्वयंपाक\nबैलगाडी सफर\nलोकसंगीत संध्या\nगावरान रात्रीचे जेवण"), meetingPoint: b("Ghatghar village community hall", "घाटघर गाव समाज मंदिर"), dates: weekends.slice(0, 8), active: true },
    { id: "p5", name: b("Family Weekend Package", "फॅमिली वीकेंड पॅकेज"), description: b("Two relaxed days for the whole family: a homestay night, an easy walk to the pass, a village tour, bonfire and all home-cooked meals included.", "संपूर्ण कुटुंबासाठी दोन निवांत दिवस: होमस्टेमध्ये मुक्काम, घाटापर्यंत सोपी भ्रमंती, गाव सफर, शेकोटी आणि सर्व घरगुती जेवण समाविष्ट."), images: ["img:family", "img:hotel1", "img:thali"], duration: b("2 days / 1 night", "२ दिवस / १ रात्र"), difficulty: "easy", price: 3499, maxGroup: 12, activities: b("1 night homestay (twin sharing)\nAll meals (4)\nNaneghat pass walk\nVillage tour and bonfire\nChildren's nature games", "१ रात्र होमस्टे (दोघांत एक खोली)\nसर्व जेवण (४)\nनाणेघाट भ्रमंती\nगाव सफर व शेकोटी\nमुलांसाठी निसर्ग खेळ"), meetingPoint: b("Sahyadri Homestay, Ghatghar", "सह्याद्री होमस्टे, घाटघर"), dates: weekends.filter((_, i) => i % 2 === 0), active: true },
    { id: "p6", name: b("Naneghat Photography Tour", "नाणेघाट फोटोग्राफी टूर"), description: b("Chase the best light with a local guide: sunrise over the Konkan valley, the reverse waterfall in monsoon, heritage details in the caves and a golden-hour ridge walk.", "स्थानिक मार्गदर्शकासोबत उत्तम प्रकाशाचा पाठलाग करा: कोकण दरीवरचा सूर्योदय, पावसाळ्यातील उलटा धबधबा, लेण्यांमधील वारसा आणि सोनेरी सायंकाळची डोंगरधार."), images: ["img:photography", "img:viewpoint", "img:waterfall"], duration: b("1 day (sunrise to sunset)", "१ दिवस (सूर्योदय ते सूर्यास्त)"), difficulty: "moderate", price: 1499, maxGroup: 10, activities: b("Sunrise and sunset viewpoints\nHeritage and landscape spots\nLocal guide and porter support\nBreakfast and lunch", "सूर्योदय व सूर्यास्त व्ह्यू पॉइंट\nवारसा व निसर्ग ठिकाणे\nस्थानिक मार्गदर्शक व मदतनीस\nन्याहारी व जेवण"), meetingPoint: b("Naneghat plateau parking, 5:30 am", "नाणेघाट पठार पार्किंग, पहाटे ५:३०"), dates: weekends.slice(2), active: true },
  ];

  const tourBookings: TourBooking[] = Array.from({ length: 36 }, (_, i) => {
    const p = pickOne(packages);
    const a = age();
    const date = addDays(today, -a + 4 + Math.floor(rnd() * 14));
    const r = rnd();
    const status: BookingStatus =
      a < 4 ? (r < 0.65 ? "pending" : "confirmed") : date < today ? (r < 0.8 ? "completed" : r < 0.93 ? "cancelled" : "rejected") : r < 0.82 ? "confirmed" : "cancelled";
    const participants = 1 + Math.floor(rnd() * 5);
    return {
      id: "TB-" + (3001 + i),
      packageId: p.id,
      customer: person(),
      date,
      participants,
      amount: participants * p.price,
      status,
      ...pay(a, status === "cancelled" || status === "rejected", status === "pending"),
      createdAt: daysAgoIso(a, 9 + Math.floor(rnd() * 10)),
      note: "",
    };
  });

  const verify = b(" Seasonal conditions and access change — please verify locally before you travel.", " हंगामानुसार परिस्थिती व प्रवेश बदलतो — प्रवासापूर्वी स्थानिक पातळीवर खात्री करा.");
  const destinations: DB["destinations"] = [
    { id: "d1", name: b("Naneghat Mountain Pass", "नाणेघाट खिंड"), image: "img:pass", gallery: ["img:pass", "img:hero", "img:viewpoint"], description: b("A dramatic rock-cut pass in the Sahyadri that links the Konkan coast with the Deccan plateau. Walk through the narrow gap between towering basalt walls and step out to sweeping valley views and the thumb-shaped pinnacle locals call Nanacha Angtha.", "कोकण किनारपट्टी आणि दख्खनचे पठार यांना जोडणारी सह्याद्रीतील कातळात कोरलेली भव्य खिंड. उंच काळ्या कातळभिंतींमधल्या अरुंद वाटेतून चालत जा आणि समोर उलगडणारी दरी व 'नानाचा अंगठा' सुळका पाहा."), location: b("Naneghat, near Ghatghar, Junnar taluka, Pune district, Maharashtra", "नाणेघाट, घाटघर जवळ, ता. जुन्नर, जि. पुणे, महाराष्ट्र"), bestTime: b("June to February (monsoon for mist and greenery, winter for clear views)", "जून ते फेब्रुवारी (धुकं व हिरवाईसाठी पावसाळा, स्वच्छ दृश्यांसाठी हिवाळा)"), duration: b("2–3 hours at the top; 5–6 hours with the trek from the base", "वर २–३ तास; पायथ्यापासून ट्रेकसह ५–६ तास"), travel: b("Reach the plateau by road via Junnar and Ghatghar, or trek up from the base on the Kalyan–Murbad–Malshej road. Roughly 3–4 hours by road from Pune or Mumbai.", "जुन्नर–घाटघर मार्गे रस्त्याने पठारावर पोहोचा किंवा कल्याण–मुरबाड–माळशेज रस्त्यावरील पायथ्यापासून ट्रेक करा. पुणे किंवा मुंबईहून रस्त्याने साधारण ३–४ तास."), experiences: b("Walk through the rock-cut pass\nSunrise and sunset over the Konkan\nView of the Nanacha Angtha pinnacle\nMonsoon clouds rising through the gap", "कातळ खिंडीतून भ्रमंती\nकोकणावरचा सूर्योदय व सूर्यास्त\nनानाचा अंगठा सुळक्याचे दर्शन\nखिंडीतून वर येणारे पावसाळी ढग"), featured: true },
    { id: "d2", name: b("Naneghat Ancient Trade Route", "नाणेघाट प्राचीन व्यापारी मार्ग"), image: "img:traderoute", gallery: ["img:traderoute", "img:trek", "img:pass"], description: b("For around two thousand years traders walked this stone-stepped route between the ports of the Konkan and the markets of Junnar. A large carved stone pot near the pass is traditionally believed to have been used to collect toll — which is how the 'coin pass' got its name.", "सुमारे दोन हजार वर्षे व्यापारी या दगडी पायऱ्यांच्या मार्गाने कोकणातील बंदरे आणि जुन्नरच्या बाजारपेठेदरम्यान ये-जा करत. खिंडीजवळचा मोठा दगडी रांजण जकात गोळा करण्यासाठी वापरला जात असे, अशी पारंपरिक समजूत आहे — त्यावरूनच 'नाणे'घाट हे नाव पडले."), location: b("From the base village on the Konkan side up to the Naneghat pass", "कोकण बाजूच्या पायथ्याच्या गावापासून नाणेघाट खिंडीपर्यंत"), bestTime: b("October to February; monsoon for experienced walkers", "ऑक्टोबर ते फेब्रुवारी; अनुभवी ट्रेकर्ससाठी पावसाळा"), duration: b("2.5–3 hours up, 2 hours down", "चढाई २.५–३ तास, उतराई २ तास"), travel: b("The trail head is on the Kalyan–Murbad–Malshej road. Local guides are available through the Samiti.", "ट्रेकची सुरुवात कल्याण–मुरबाड–माळशेज रस्त्यावर आहे. समितीमार्फत स्थानिक मार्गदर्शक उपलब्ध."), experiences: b("Climb the old stone steps\nSee the carved stone toll pot\nRest at rock-cut water cisterns\nHear trade-route stories from local guides", "जुन्या दगडी पायऱ्या चढा\nकोरीव दगडी रांजण पाहा\nकातळातील पाण्याच्या टाक्यांजवळ विसावा\nस्थानिक मार्गदर्शकांकडून व्यापारी मार्गाच्या कथा ऐका"), featured: true },
    { id: "d3", name: b("Naneghat Reverse Waterfall", "नाणेघाट उलटा धबधबा"), image: "img:waterfall", gallery: ["img:waterfall", "img:hero"], description: b("In peak monsoon, strong winds rushing up the cliff push the falling water back into the sky, creating the famous 'reverse waterfall'. It is a natural spectacle that depends entirely on rain and wind.", "ऐन पावसाळ्यात कड्यावरून वर येणारा जोरदार वारा कोसळणाऱ्या पाण्याला पुन्हा आकाशाकडे फेकतो आणि प्रसिद्ध 'उलटा धबधबा' तयार होतो. हा निसर्गाचा चमत्कार पूर्णपणे पाऊस आणि वाऱ्यावर अवलंबून असतो."), location: b("Cliff edge on the Naneghat plateau, a short walk from the pass", "नाणेघाट पठारावरील कड्याची कडा, खिंडीपासून थोड्या अंतरावर"), bestTime: b("July to September, on windy rainy days", "जुलै ते सप्टेंबर, वादळी पावसाच्या दिवशी"), duration: b("1 hour", "१ तास"), travel: b("About 10–15 minutes on foot from the plateau parking. Rocks are slippery — keep well away from the edge.", "पठारावरील पार्किंगपासून पायी साधारण १०–१५ मिनिटे. खडक निसरडे असतात — कड्यापासून दूर राहा."), experiences: b("Watch water blow upward in the wind\nMonsoon mist and cloud walks\nPhotography from safe viewpoints", "वाऱ्याने वर उडणारे पाणी पाहा\nपावसाळी धुकं आणि ढगांतून भ्रमंती\nसुरक्षित ठिकाणांहून फोटोग्राफी"), featured: true },
    { id: "d4", name: b("Jivdhan Fort", "जीवधन किल्ला"), image: "img:jivdhan", gallery: ["img:jivdhan", "img:trek", "img:viewpoint"], description: b("A hill fort that guarded the Naneghat route. Steep rock-cut steps lead to old gateways, granaries and water tanks, with the striking Vanarlingi pinnacle standing beside it.", "नाणेघाट मार्गाचे रक्षण करणारा गिरिदुर्ग. कातळात कोरलेल्या उभ्या पायऱ्या जुन्या दरवाजांकडे, धान्यकोठारांकडे आणि पाण्याच्या टाक्यांकडे नेतात; शेजारीच देखणा वानरलिंगी सुळका उभा आहे."), location: b("Near Ghatghar village, a few kilometres from Naneghat", "घाटघर गावाजवळ, नाणेघाटापासून काही किलोमीटरवर"), bestTime: b("October to February", "ऑक्टोबर ते फेब्रुवारी"), duration: b("5–7 hours for the full trek", "संपूर्ण ट्रेकसाठी ५–७ तास"), travel: b("Start from Ghatghar village. Some sections are steep and exposed — go with a local guide.", "घाटघर गावातून सुरुवात करा. काही टप्पे उभे व अवघड आहेत — स्थानिक मार्गदर्शक सोबत घ्या."), experiences: b("Climb rock-cut steps\nExplore fort gateways and granaries\nSee the Vanarlingi pinnacle\nWide views of the Sahyadri forts", "कातळातील पायऱ्या चढा\nकिल्ल्याचे दरवाजे व कोठारे पाहा\nवानरलिंगी सुळका पाहा\nसह्याद्रीतील किल्ल्यांचे विस्तीर्ण दृश्य"), featured: true },
    { id: "d5", name: b("Naneghat Caves", "नाणेघाट लेणी"), image: "img:caves", gallery: ["img:caves", "img:pass"], description: b("Rock-cut caves beside the pass, known for ancient Brahmi inscriptions from the Satavahana period — an important record of early Deccan history. The caves once sheltered travellers on the trade route.", "खिंडीलगतची कातळात कोरलेली लेणी, सातवाहन काळातील प्राचीन ब्राह्मी शिलालेखांसाठी प्रसिद्ध — दख्खनच्या प्राचीन इतिहासाचा महत्त्वाचा दस्तऐवज. ही लेणी एकेकाळी व्यापारी मार्गावरील प्रवाशांचा विसावा होती."), location: b("Beside the Naneghat pass", "नाणेघाट खिंडीलगत"), bestTime: b("All year; easiest October to May", "वर्षभर; ऑक्टोबर ते मे सर्वात सोयीचे"), duration: b("45 minutes", "४५ मिनिटे"), travel: b("A two-minute walk from the top of the pass. Please do not touch or mark the inscriptions.", "खिंडीच्या माथ्यापासून दोन मिनिटांचे अंतर. कृपया शिलालेखांना स्पर्श करू नका किंवा खुणा करू नका."), experiences: b("See ancient inscriptions\nRock-cut water cisterns\nHeritage walk with a local guide", "प्राचीन शिलालेख पाहा\nकातळातील पाण्याची टाकी\nस्थानिक मार्गदर्शकासोबत वारसा फेरी"), featured: true },
    { id: "d6", name: b("Scenic Sahyadri Viewpoints", "सह्याद्रीचे निसर्गरम्य व्ह्यू पॉइंट"), image: "img:viewpoint", gallery: ["img:viewpoint", "img:photography", "img:hero"], description: b("The plateau edge offers a string of viewpoints over the Konkan valley and the layered Sahyadri ranges — perfect for sunrise, sunset and stargazing on clear winter nights.", "पठाराच्या कडेवरून कोकण दरी आणि सह्याद्रीच्या रांगांचे विहंगम दर्शन घडवणारे अनेक व्ह्यू पॉइंट — सूर्योदय, सूर्यास्त आणि हिवाळ्यातील निरभ्र रात्री आकाशदर्शनासाठी उत्तम."), location: b("Along the Naneghat plateau edge", "नाणेघाट पठाराच्या कडेने"), bestTime: b("October to February for clear skies", "निरभ्र आकाशासाठी ऑक्टोबर ते फेब्रुवारी"), duration: b("1–2 hours", "१–२ तास"), travel: b("Easy walking paths from the plateau parking. Carry a torch if you stay for sunset.", "पठारावरील पार्किंगपासून सोप्या पायवाटा. सूर्यास्तापर्यंत थांबणार असाल तर टॉर्च सोबत ठेवा."), experiences: b("Sunrise and sunset\nLandscape photography\nStargazing\nPicnic on the meadows", "सूर्योदय व सूर्यास्त\nनिसर्ग फोटोग्राफी\nआकाशदर्शन\nकुरणावर सहभोजन"), featured: false },
    { id: "d7", name: b("Nearby Nature & Village Attractions", "जवळची निसर्ग व ग्राम पर्यटन स्थळे"), image: "img:village", gallery: ["img:village", "img:farming", "img:naturewalk", "img:culture"], description: b("Beyond the pass lie quiet villages, paddy terraces, forest trails, old temples and seasonal streams. Stay with a local family, walk the fields and experience everyday Sahyadri village life.", "खिंडीपलीकडे शांत गावे, भातखाचरे, जंगलवाटा, जुनी मंदिरे आणि हंगामी ओढे आहेत. स्थानिक कुटुंबासोबत राहा, शेतातून फिरा आणि सह्याद्रीतील गावाचे रोजचे जीवन अनुभवा."), location: b("Ghatghar and surrounding villages, Junnar taluka", "घाटघर व परिसरातील गावे, ता. जुन्नर"), bestTime: b("June to February", "जून ते फेब्रुवारी"), duration: b("Half day to 2 days", "अर्धा दिवस ते २ दिवस"), travel: b("Villages are connected by narrow rural roads. Homestays can arrange local guides and transport.", "गावे अरुंद ग्रामीण रस्त्यांनी जोडलेली आहेत. होमस्टे स्थानिक मार्गदर्शक व वाहनाची व्यवस्था करू शकतात."), experiences: b("Paddy field walks\nBullock cart ride\nTemple and village visits\nForest and bird walks", "भातशेतीतून भ्रमंती\nबैलगाडी सफर\nमंदिर व गाव भेट\nजंगल व पक्षी निरीक्षण"), featured: false },
  ].map((d) => ({ ...d, travel: b(d.travel.en + verify.en, d.travel.mr + verify.mr) }));

  const desig: [Bi, Bi][] = [
    [b("Chairperson", "अध्यक्ष"), b("Leads the Samiti and represents the village in tourism matters.", "समितीचे नेतृत्व करतात व पर्यटन विषयांत गावाचे प्रतिनिधित्व करतात.")],
    [b("Vice Chairperson", "उपाध्यक्ष"), b("Supports planning and coordinates with local institutions.", "नियोजनात सहकार्य करतात व स्थानिक संस्थांशी समन्वय साधतात.")],
    [b("Secretary", "सचिव"), b("Manages records, meetings and day-to-day communication.", "नोंदी, बैठका आणि दैनंदिन पत्रव्यवहार सांभाळतात.")],
    [b("Joint Secretary", "सहसचिव"), b("Assists the Secretary and handles partner registrations.", "सचिवांना सहाय्य करतात व भागीदार नोंदणी पाहतात.")],
    [b("Treasurer", "खजिनदार"), b("Looks after accounts, payments and transparent reporting.", "हिशोब, देयके आणि पारदर्शक अहवाल सांभाळतात.")],
    [b("Tourism Coordinator", "पर्यटन समन्वयक"), b("Plans visitor experiences and promotes local attractions.", "पर्यटकांच्या अनुभवांचे नियोजन व स्थानिक स्थळांचा प्रचार करतात.")],
    [b("Hospitality Coordinator", "आतिथ्य समन्वयक"), b("Works with homestay and hotel owners on quality and comfort.", "होमस्टे व हॉटेल मालकांसोबत दर्जा व सोयींवर काम करतात.")],
    [b("Food Vendor Coordinator", "खाद्य विक्रेता समन्वयक"), b("Supports local food vendors and women's self-help groups.", "स्थानिक खाद्य विक्रेते व महिला बचत गटांना मदत करतात.")],
    [b("Trekking & Safety Coordinator", "ट्रेकिंग व सुरक्षा समन्वयक"), b("Trains local guides and oversees trail safety.", "स्थानिक मार्गदर्शकांना प्रशिक्षण देतात व ट्रेक सुरक्षेवर लक्ष ठेवतात.")],
    [b("Culture & Heritage Coordinator", "संस्कृती व वारसा समन्वयक"), b("Works to preserve local traditions, festivals and heritage sites.", "स्थानिक परंपरा, सण आणि वारसा स्थळांच्या जतनासाठी काम करतात.")],
  ];

  const g = (id: number, en: string, mr: string, category: string, image: string, featured = false) => ({ id: "g" + id, title: b(en, mr), category, image: "img:" + image, featured });

  return {
    hotels: [
      { id: "h1", name: b("Sahyadri Homestay", "सह्याद्री होमस्टे"), ownerName: "Sample Owner 1", mobile: PH, email: "hotel@naneghat.demo", location: b("Ghatghar village, near Naneghat", "घाटघर गाव, नाणेघाट जवळ"), description: b("A warm family-run homestay with a tiled-roof veranda, home-cooked Maharashtrian meals and valley views — a 10-minute drive from the Naneghat plateau.", "कौलारू ओसरी, घरगुती महाराष्ट्रीयन जेवण आणि दरीचे दृश्य असलेला आपुलकीचा कौटुंबिक होमस्टे — नाणेघाट पठारापासून गाडीने १० मिनिटे."), amenities: ["Home-cooked meals", "Mountain view", "Parking", "Hot water", "Bonfire"], images: ["img:hotel1", "img:room1", "img:room2"], rating: 4.8, status: "approved", available: true, createdAt: daysAgoIso(330) },
      { id: "h2", name: b("Ghatghar Eco Cottages", "घाटघर इको कॉटेजेस"), ownerName: "Sample Owner 2", mobile: PH, email: MAIL, location: b("Hillside above Ghatghar village", "घाटघर गावावरील डोंगरउतार"), description: b("Stone-and-wood cottages set on a green hillside with lantern-lit pathways, guided treks and farm-fresh food.", "हिरव्या डोंगरउतारावरील दगड-लाकडाची कॉटेजेस, कंदिलांनी उजळलेल्या वाटा, मार्गदर्शित ट्रेक आणि शेतातील ताजे जेवण."), amenities: ["Mountain view", "Guided treks", "Home-cooked meals", "Parking", "Wi-Fi"], images: ["img:hotel2", "img:room2", "img:room1"], rating: 4.6, status: "approved", available: true, createdAt: daysAgoIso(300) },
      { id: "h3", name: b("Jivdhan View Farmstay", "जीवधन व्ह्यू फार्मस्टे"), ownerName: "Sample Owner 3", mobile: PH, email: MAIL, location: b("Paddy fields below Jivdhan fort", "जीवधन किल्ल्याखालील भातशेती"), description: b("Wake up beside paddy fields with Jivdhan fort on the horizon. Simple rooms, a group dormitory and hands-on farm activities.", "भातशेतीच्या कडेला, क्षितिजावर जीवधन किल्ला पाहत सकाळ अनुभवा. साध्या खोल्या, ग्रुप डॉर्मिटरी आणि प्रत्यक्ष शेतीचे अनुभव."), amenities: ["Farm tour", "Home-cooked meals", "Parking", "Bonfire"], images: ["img:hotel3", "img:room1", "img:farming"], rating: 4.5, status: "approved", available: true, createdAt: daysAgoIso(250) },
      { id: "h4", name: b("Kukdeshwar Village Stay", "कुकडेश्वर ग्राम निवास"), ownerName: "Sample Owner 4", mobile: PH, email: MAIL, location: b("Beside the old village temple", "जुन्या गाव मंदिराशेजारी"), description: b("A clean, simple guesthouse next to an old stone temple — ideal for budget travellers and trekking groups.", "जुन्या दगडी मंदिराशेजारील स्वच्छ, साधे अतिथीगृह — कमी खर्चात प्रवास करणाऱ्यांसाठी व ट्रेकिंग ग्रुपसाठी उत्तम."), amenities: ["Hot water", "Parking", "Home-cooked meals"], images: ["img:hotel4", "img:room1"], rating: 4.3, status: "approved", available: true, createdAt: daysAgoIso(190) },
      { id: "h5", name: b("Naneghat Nest Homestay", "नाणेघाट नेस्ट होमस्टे"), ownerName: "Sample Owner 5", mobile: PH, email: MAIL, location: b("Naneghat plateau road", "नाणेघाट पठार रस्ता"), description: b("New two-room homestay close to the plateau. Registration awaiting Samiti approval.", "पठाराजवळील नवीन दोन खोल्यांचा होमस्टे. नोंदणी समितीच्या मंजुरीच्या प्रतीक्षेत."), amenities: ["Parking", "Hot water"], images: ["img:hotel3"], rating: 0, status: "pending", available: true, createdAt: daysAgoIso(2) },
    ],
    rooms,
    hotelBookings,
    vendors: [
      { id: "v1", name: b("Aai's Kitchen", "आईचं स्वयंपाकघर"), ownerName: "Sample Vendor 1", mobile: PH, email: "vendor@naneghat.demo", address: b("Ghatghar village main lane", "घाटघर गाव मुख्य आळी"), categories: ["thali", "pithla", "zunka", "thecha", "beverages"], description: b("Wood-fired village meals cooked by a women's self-help group.", "महिला बचत गटाने चुलीवर बनवलेले गावरान जेवण."), image: "img:thali", rating: 4.8, status: "approved", active: true, createdAt: daysAgoIso(320) },
      { id: "v2", name: b("Ghatghar Bhakri Kendra", "घाटघर भाकरी केंद्र"), ownerName: "Sample Vendor 2", mobile: PH, email: MAIL, address: b("Near Naneghat plateau parking", "नाणेघाट पठार पार्किंगजवळ"), categories: ["thali", "pithla", "zunka", "snacks"], description: b("Hot bhakri plates, bhaji and chai for trekkers, right by the plateau.", "ट्रेकर्ससाठी पठारालगत गरम भाकरी, भजी आणि चहा."), image: "img:snacks", rating: 4.5, status: "approved", active: true, createdAt: daysAgoIso(280) },
      { id: "v3", name: b("Sahyadri Gruh Udyog", "सह्याद्री गृह उद्योग"), ownerName: "Sample Vendor 3", mobile: PH, email: MAIL, address: b("Community hall, Ghatghar", "समाज मंदिर, घाटघर"), categories: ["pickles", "sweets", "thecha"], description: b("Homemade pickles, sweets and dry chutneys to take home.", "घरी नेण्यासाठी घरगुती लोणची, गोड पदार्थ आणि सुक्या चटण्या."), image: "img:pickle", rating: 4.7, status: "approved", active: true, createdAt: daysAgoIso(210) },
      { id: "v4", name: b("Malhar Snacks Corner", "मल्हार स्नॅक्स कॉर्नर"), ownerName: "Sample Vendor 4", mobile: PH, email: MAIL, address: b("Naneghat base village", "नाणेघाट पायथा गाव"), categories: ["snacks", "beverages"], description: b("New snacks stall at the trek base. Registration awaiting approval.", "ट्रेकच्या पायथ्याशी नवीन स्नॅक्स स्टॉल. नोंदणी मंजुरीच्या प्रतीक्षेत."), image: "img:snacks", rating: 0, status: "pending", active: true, createdAt: daysAgoIso(1) },
    ],
    foods,
    foodOrders,
    packages,
    tourBookings,
    customers,
    reviews: [
      { id: "rv1", name: "Sneha P.", place: "Pune", rating: 5, text: b("The homestay felt like visiting family. Pithla bhakri on the chulha and the sunrise at the pass were unforgettable.", "होमस्टेमध्ये अगदी नातेवाइकांकडे आल्यासारखं वाटलं. चुलीवरचं पिठलं-भाकरी आणि खिंडीतला सूर्योदय अविस्मरणीय होता."), status: "approved", featured: true, createdAt: daysAgoIso(12) },
      { id: "rv2", name: "Rohan D.", place: "Mumbai", rating: 5, text: b("Our guide knew every story of the old trade route. Well organised trek and very safe.", "आमच्या मार्गदर्शकाला जुन्या व्यापारी मार्गाची प्रत्येक गोष्ट माहीत होती. उत्तम नियोजन आणि सुरक्षित ट्रेक."), status: "approved", featured: true, createdAt: daysAgoIso(25) },
      { id: "rv3", name: "Priya J.", place: "Nashik", rating: 4, text: b("Booked the family weekend package — kids loved the bullock cart ride and the bonfire.", "फॅमिली वीकेंड पॅकेज घेतलं — मुलांना बैलगाडी सफर आणि शेकोटी खूप आवडली."), status: "approved", featured: true, createdAt: daysAgoIso(40) },
      { id: "rv4", name: "Amit S.", place: "Thane", rating: 5, text: b("Saw the reverse waterfall in July. Magical! Ordered hot bhaji and chai right from the site.", "जुलैमध्ये उलटा धबधबा पाहिला. अद्भुत! वेबसाइटवरूनच गरम भजी आणि चहा मागवला."), status: "approved", featured: false, createdAt: daysAgoIso(150) },
      { id: "rv5", name: "Meera S.", place: "Pune", rating: 4, text: b("Lovely to see the whole village working together. The pickles we bought are already finished!", "संपूर्ण गाव एकत्र काम करताना पाहून आनंद झाला. घेतलेली लोणची केव्हाच संपली!"), status: "approved", featured: false, createdAt: daysAgoIso(64) },
      { id: "rv6", name: "Vikram C.", place: "Kalyan", rating: 5, text: b("Jivdhan trek was tough but the guides were excellent. Will come back in winter.", "जीवधन ट्रेक अवघड होता पण मार्गदर्शक उत्तम होते. हिवाळ्यात पुन्हा येणार."), status: "approved", featured: false, createdAt: daysAgoIso(88) },
      { id: "rv7", name: "Anjali G.", place: "Aurangabad", rating: 4, text: b("Clean rooms and very kind hosts. Mobile network is weak, which was honestly a blessing.", "स्वच्छ खोल्या आणि प्रेमळ यजमान. मोबाईल नेटवर्क कमी आहे, पण तेच छान वाटलं."), status: "pending", featured: false, createdAt: daysAgoIso(1) },
      { id: "rv8", name: "Kiran B.", place: "Satara", rating: 3, text: b("Beautiful place. Parking gets crowded on Sundays, so reach early.", "सुंदर ठिकाण. रविवारी पार्किंगला गर्दी होते, त्यामुळे लवकर पोहोचा."), status: "pending", featured: false, createdAt: daysAgoIso(0, 7) },
    ],
    committee: desig.map(([designation, intro], i) => ({
      id: "m" + (i + 1),
      name: "Sample Member " + String(i + 1).padStart(2, "0"),
      designation,
      intro,
      mobile: PH,
      email: MAIL,
      photo: "",
      active: true,
      order: i + 1,
    })),
    gallery: [
      g(1, "Clouds over the pass", "खिंडीवरचे ढग", "nature", "hero", true),
      g(2, "The rock-cut pass", "कातळ खिंड", "nature", "pass", true),
      g(3, "Reverse waterfall", "उलटा धबधबा", "nature", "waterfall", true),
      g(4, "Sunset ranges", "सूर्यास्ताच्या रांगा", "nature", "viewpoint", true),
      g(5, "Ancient caves", "प्राचीन लेणी", "culture", "caves", true),
      g(6, "Old trade steps", "जुन्या व्यापारी पायऱ्या", "culture", "traderoute"),
      g(7, "Folk evening", "लोककला संध्या", "culture", "culture", true),
      g(8, "Paddy transplanting", "भात लावणी", "culture", "farming"),
      g(9, "Village lane", "गावची वाट", "culture", "village", true),
      g(10, "Trek to the pass", "खिंडीकडे ट्रेक", "tourism", "trek", true),
      g(11, "Jivdhan fort", "जीवधन किल्ला", "tourism", "jivdhan"),
      g(12, "Forest walk", "जंगल भ्रमंती", "tourism", "naturewalk"),
      g(13, "Sunrise shoot", "सूर्योदय फोटोग्राफी", "tourism", "photography"),
      g(14, "Family picnic", "कौटुंबिक सहल", "tourism", "family"),
      g(15, "Village homestay", "गावातील होमस्टे", "stay", "hotel1"),
      g(16, "Eco cottages", "इको कॉटेजेस", "stay", "hotel2"),
      g(17, "Gavran thali", "गावरान थाळी", "food", "thali"),
      g(18, "Puran poli & modak", "पुरणपोळी आणि मोदक", "food", "sweets"),
    ],
    destinations,
    messages: [],
    cart: [],
    settings: {
      heroTitle: b("Discover Naneghat – Experience Nature, Culture & Village Life", "नाणेघाट अनुभवा – निसर्ग, संस्कृती आणि ग्रामजीवन"),
      heroSubtitle: b("Explore the beauty of Sahyadri, experience authentic Maharashtrian hospitality, enjoy local food and discover unforgettable adventures.", "सह्याद्रीचे सौंदर्य पाहा, अस्सल मराठमोळा पाहुणचार अनुभवा, स्थानिक खाद्यपदार्थांचा आस्वाद घ्या आणि अविस्मरणीय साहसांचा शोध घ्या."),
      heroImage: "img:hero",
      bannerEnabled: true,
      banner: b("Monsoon and winter bookings are open — plan your Naneghat visit with local hosts.", "पावसाळी व हिवाळी बुकिंग सुरू — स्थानिक यजमानांसोबत नाणेघाट भेटीचे नियोजन करा."),
      aboutTitle: b("A village-led tourism initiative", "गावाने चालवलेला पर्यटन उपक्रम"),
      aboutText: b("Naneghat Gramparyatan is run by the Naneghat Gramparyatan Samiti — a ten-member village committee that brings local homestays, food vendors and guides together on one platform. Every booking supports village families, protects the Sahyadri landscape and keeps local culture alive.", "नाणेघाट ग्रामपर्यटन हा उपक्रम नाणेघाट ग्रामपर्यटन समिती चालवते — दहा सदस्यांची ही ग्रामसमिती स्थानिक होमस्टे, खाद्य विक्रेते आणि मार्गदर्शक यांना एका व्यासपीठावर आणते. प्रत्येक बुकिंगमुळे गावातील कुटुंबांना हातभार लागतो, सह्याद्रीच्या निसर्गाचे रक्षण होते आणि स्थानिक संस्कृती जिवंत राहते."),
      phone: PH,
      email: MAIL,
      whatsapp: "910000000000",
      instagram: "https://www.instagram.com/",
      facebook: "https://www.facebook.com/",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Naneghat%2C+Maharashtra",
      address: b("Naneghat, near Ghatghar, Junnar taluka, Pune district, Maharashtra, India", "नाणेघाट, घाटघर जवळ, ता. जुन्नर, जि. पुणे, महाराष्ट्र, भारत"),
      footerText: b("A community tourism initiative of Naneghat Gramparyatan Samiti — promoting local stays, food, treks and culture in the Sahyadri.", "नाणेघाट ग्रामपर्यटन समितीचा समुदाय पर्यटन उपक्रम — सह्याद्रीतील स्थानिक निवास, खाद्य, ट्रेक आणि संस्कृतीचा प्रसार."),
      sections: { about: true, attractions: true, hotels: true, food: true, adventure: true, packages: true, why: true, village: true, reviews: true, gallery: true, partner: true, cta: true },
    },
  };
}
