// AyurChain Multilingual Support for Indian Languages
const translations = {
    en: {
        // Header
        title: "AyurChain Collector",
        subtitle: "Record Herb Collection Data",
        
        // Form Labels
        collectionId: "Collection ID",
        collectorId: "Collector ID", 
        species: "Herb Species",
        quantity: "Quantity",
        unit: "Unit",
        harvestMethod: "Harvest Method",
        notes: "Notes",
        
        // Buttons
        captureLocation: "📍 Capture Location",
        submitCollection: "✅ Submit Collection",
        voiceInput: "🎤 Voice Input",
        languageSwitch: "🌐 Language",
        
        // Status Messages
        locationCaptured: "Location captured successfully",
        submittingData: "Submitting data...",
        dataSubmitted: "Data submitted successfully",
        networkOffline: "Network unavailable. Saved offline.",
        networkOnline: "Network connected",
        
        // Form Options
        units: {
            kg: "Kilograms",
            g: "Grams", 
            lbs: "Pounds"
        },
        harvestMethods: {
            wild: "Wild Collection",
            cultivated: "Cultivated",
            organic: "Organic"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "Start voice input",
            stop: "Stop voice input",
            clear: "Clear form",
            submit: "Submit collection",
            location: "Capture location",
            help: "Show help",
            language: "Change language"
        },
        
        // Voice Prompts
        voicePrompts: {
            listening: "Listening... Speak now",
            speakId: "Please speak the collector ID",
            speakSpecies: "Please speak the herb species name",
            speakQuantity: "Please speak the quantity number",
            speakMethod: "Please speak harvest method",
            speakNotes: "Please speak any notes",
            tryAgain: "Please try again",
            notUnderstood: "Sorry, I didn't understand. Please try again"
        },
        
        // Validation Messages
        validation: {
            required: "This field is required",
            invalidQuantity: "Please enter a valid quantity",
            invalidLocation: "Please capture location first"
        }
    },
    
    hi: {
        // Header
        title: "आयुरचेन कलेक्टर",
        subtitle: "जड़ी-बूटी संग्रह डेटा रिकॉर्ड करें",
        
        // Form Labels
        collectionId: "संग्रह आईडी",
        collectorId: "कलेक्टर आईडी",
        species: "जड़ी-बूटी प्रजाति",
        quantity: "मात्रा",
        unit: "इकाई",
        harvestMethod: "कटाई विधि",
        notes: "टिप्पणियां",
        
        // Buttons
        captureLocation: "📍 स्थान कैप्चर करें",
        submitCollection: "✅ संग्रह जमा करें",
        voiceInput: "🎤 आवाज इनपुट",
        languageSwitch: "🌐 भाषा",
        
        // Status Messages
        locationCaptured: "स्थान सफलतापूर्वक कैप्चर किया गया",
        submittingData: "डेटा जमा किया जा रहा है...",
        dataSubmitted: "डेटा सफलतापूर्वक जमा किया गया",
        networkOffline: "नेटवर्क अनुपलब्ध। ऑफलाइन सेव किया गया।",
        networkOnline: "नेटवर्क जुड़ा हुआ है",
        
        // Form Options
        units: {
            kg: "किलोग्राम",
            g: "ग्राम",
            lbs: "पाउंड"
        },
        harvestMethods: {
            wild: "जंगली संग्रह",
            cultivated: "खेती",
            organic: "जैविक"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "आवाज इनपुट शुरू करें",
            stop: "आवाज इनपुट बंद करें",
            clear: "फॉर्म साफ करें",
            submit: "संग्रह जमा करें",
            location: "स्थान कैप्चर करें",
            help: "सहायता दिखाएं",
            language: "भाषा बदलें"
        },
        
        // Voice Prompts
        voicePrompts: {
            listening: "सुन रहे हैं... अब बोलें",
            speakId: "कृपया संग्राहक आईडी बोलें",
            speakSpecies: "कृपया जड़ी-बूटी का नाम बोलें",
            speakQuantity: "कृपया मात्रा की संख्या बोलें",
            speakMethod: "कृपया कटाई विधि बोलें",
            speakNotes: "कृपया कोई टिप्पणी बोलें",
            tryAgain: "कृपया फिर से कोशिश करें",
            notUnderstood: "माफ करें, मैं समझ नहीं पाया। कृपया फिर से कोशिश करें"
        },
        
        // Validation Messages
        validation: {
            required: "यह फील्ड आवश्यक है",
            invalidQuantity: "कृपया वैध मात्रा दर्ज करें",
            invalidLocation: "कृपया पहले स्थान कैप्चर करें"
        }
    },
    
    ta: {
        // Header
        title: "ஆயுர்செயின் கலெக்டர்",
        subtitle: "மூலிகை சேகரிப்பு தரவை பதிவு செய்யுங்கள்",
        
        // Form Labels
        collectionId: "சேகரிப்பு ஐடி",
        collectorId: "கலெக்டர் ஐடி",
        species: "மூலிகை இனம்",
        quantity: "அளவு",
        unit: "அலகு",
        harvestMethod: "அறுவடை முறை",
        notes: "குறிப்புகள்",
        
        // Buttons
        captureLocation: "📍 இடத்தை பிடிக்கவும்",
        submitCollection: "✅ சேகரிப்பை சமர்ப்பிக்கவும்",
        voiceInput: "🎤 குரல் உள்ளீடு",
        languageSwitch: "🌐 மொழி",
        
        // Status Messages
        locationCaptured: "இடம் வெற்றிகரமாக பிடிக்கப்பட்டது",
        submittingData: "தரவு சமர்ப்பிக்கப்படுகிறது...",
        dataSubmitted: "தரவு வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது",
        networkOffline: "நெட்வொர்க் கிடைக்கவில்லை. ஆஃப்லைனில் சேமிக்கப்பட்டது.",
        networkOnline: "நெட்வொர்க் இணைக்கப்பட்டது",
        
        // Form Options
        units: {
            kg: "கிலோகிராம்",
            g: "கிராம்",
            lbs: "பவுண்டு"
        },
        harvestMethods: {
            wild: "காட்டு சேகரிப்பு",
            cultivated: "வளர்க்கப்பட்டது",
            organic: "கரிம"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "குரல் உள்ளீட்டைத் தொடங்கவும்",
            stop: "குரல் உள்ளீட்டை நிறுத்தவும்",
            clear: "படிவத்தை அழிக்கவும்",
            submit: "சேகரிப்பை சமர்ப்பிக்கவும்"
        },
        
        // Validation Messages
        validation: {
            required: "இந்த புலம் தேவை",
            invalidQuantity: "சரியான அளவை உள்ளிடவும்",
            invalidLocation: "முதலில் இடத்தை பிடிக்கவும்"
        }
    },
    
    // Marathi Translations
    mr: {
        title: "आयुर्चैन संग्राहक",
        subtitle: "औषधी वनस्पती संग्रह डेटा रेकॉर्ड करा",
        
        collectionId: "संग्रह आयडी",
        collectorId: "संग्राहक आयडी",
        species: "औषधी वनस्पती प्रजाती",
        quantity: "प्रमाण",
        unit: "एकक",
        harvestMethod: "कापणी पद्धत",
        notes: "टिप्पण्या",
        
        captureLocation: "📍 स्थान कॅप्चर करा",
        submitCollection: "✅ संग्रह सबमिट करा",
        voiceInput: "🎤 आवाज इनपुट",
        languageSwitch: "🌐 भाषा",
        
        locationCaptured: "स्थान यशस्वीरित्या कॅप्चर केले",
        submittingData: "डेटा सबमिट करत आहे...",
        dataSubmitted: "डेटा यशस्वीरित्या सबमिट केले",
        networkOffline: "नेटवर्क अनुपलब्ध। ऑफलाइन सेव्ह केले।",
        networkOnline: "नेटवर्क जोडले",
        
        units: {
            kg: "किलोग्राम",
            g: "ग्राम",
            lbs: "पाउंड"
        },
        harvestMethods: {
            wild: "जंगली संग्रह",
            cultivated: "लागवड केलेले",
            organic: "सेंद्रिय"
        },
        
        voiceCommands: {
            start: "आवाज इनपुट सुरू करा",
            stop: "आवाज इनपुट थांबवा",
            clear: "फॉर्म साफ करा",
            submit: "संग्रह सबमिट करा",
            location: "स्थान कॅप्चर करा",
            help: "मदत दाखवा",
            language: "भाषा बदला"
        },
        
        voicePrompts: {
            listening: "ऐकत आहे... आता बोला",
            speakId: "कृपया संग्राहक आयडी बोला",
            speakSpecies: "कृपया औषधी वनस्पतीचे नाव बोला",
            speakQuantity: "कृपया प्रमाणाची संख्या बोला",
            speakMethod: "कृपया कापणी पद्धत बोला",
            speakNotes: "कृपया कोणतीही टिप्पणी बोला",
            tryAgain: "कृपया पुन्हा प्रयत्न करा",
            notUnderstood: "माफ करा, मी समजलो नाही। कृपया पुन्हा प्रयत्न करा"
        },
        
        validation: {
            required: "हे फील्ड आवश्यक आहे",
            invalidQuantity: "कृपया वैध प्रमाण प्रविष्ट करा",
            invalidLocation: "कृपया वैध स्थान कॅप्चर करा"
        }
    },
    
    te: {
        // Header
        title: "ఆయుర్చైన్ కలెక్టర్",
        subtitle: "మూలికా సేకరణ డేటాను రికార్డ్ చేయండి",
        
        // Form Labels
        collectionId: "సేకరణ ID",
        collectorId: "కలెక్టర్ ID",
        species: "మూలికా జాతి",
        quantity: "పరిమాణం",
        unit: "యూనిట్",
        harvestMethod: "పంట కోత పద్ధతి",
        notes: "గమనికలు",
        
        // Buttons
        captureLocation: "📍 స్థానాన్ని క్యాప్చర్ చేయండి",
        submitCollection: "✅ సేకరణను సమర్పించండి",
        voiceInput: "🎤 వాయిస్ ఇన్పుట్",
        languageSwitch: "🌐 భాష",
        
        // Status Messages
        locationCaptured: "స్థానం విజయవంతంగా క్యాప్చర్ చేయబడింది",
        submittingData: "డేటా సమర్పించబడుతోంది...",
        dataSubmitted: "డేటా విజయవంతంగా సమర్పించబడింది",
        networkOffline: "నెట్వర్క్ అందుబాటులో లేదు. ఆఫ్లైన్‌లో సేవ్ చేయబడింది.",
        networkOnline: "నెట్వర్క్ కనెక్ట్ అయింది",
        
        // Form Options
        units: {
            kg: "కిలోగ్రాములు",
            g: "గ్రాములు",
            lbs: "పౌండ్లు"
        },
        harvestMethods: {
            wild: "అడవి సేకరణ",
            cultivated: "వ్యవసాయం",
            organic: "సేంద్రీయ"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "వాయిస్ ఇన్పుట్ ప్రారంభించండి",
            stop: "వాయిస్ ఇన్పుట్ ఆపండి",
            clear: "ఫారమ్ క్లియర్ చేయండి",
            submit: "సేకరణను సమర్పించండి"
        },
        
        // Validation Messages
        validation: {
            required: "ఈ ఫీల్డ్ అవసరం",
            invalidQuantity: "దయచేసి చెల్లుబాటు అయ్యే పరిమాణాన్ని నమోదు చేయండి",
            invalidLocation: "దయచేసి మొదట స్థానాన్ని క్యాప్చర్ చేయండి"
        }
    },
    
    bn: {
        // Header
        title: "আয়ুরচেইন কালেক্টর",
        subtitle: "ভেষজ সংগ্রহ ডেটা রেকর্ড করুন",
        
        // Form Labels
        collectionId: "সংগ্রহ আইডি",
        collectorId: "কালেক্টর আইডি",
        species: "ভেষজ প্রজাতি",
        quantity: "পরিমাণ",
        unit: "একক",
        harvestMethod: "ফসল কাটার পদ্ধতি",
        notes: "নোট",
        
        // Buttons
        captureLocation: "📍 অবস্থান ক্যাপচার করুন",
        submitCollection: "✅ সংগ্রহ জমা দিন",
        voiceInput: "🎤 ভয়েস ইনপুট",
        languageSwitch: "🌐 ভাষা",
        
        // Status Messages
        locationCaptured: "অবস্থান সফলভাবে ক্যাপচার করা হয়েছে",
        submittingData: "ডেটা জমা দেওয়া হচ্ছে...",
        dataSubmitted: "ডেটা সফলভাবে জমা দেওয়া হয়েছে",
        networkOffline: "নেটওয়ার্ক অনুপলব্ধ। অফলাইনে সংরক্ষিত।",
        networkOnline: "নেটওয়ার্ক সংযুক্ত",
        
        // Form Options
        units: {
            kg: "কিলোগ্রাম",
            g: "গ্রাম",
            lbs: "পাউন্ড"
        },
        harvestMethods: {
            wild: "বন্য সংগ্রহ",
            cultivated: "চাষ",
            organic: "জৈব"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "ভয়েস ইনপুট শুরু করুন",
            stop: "ভয়েস ইনপুট বন্ধ করুন",
            clear: "ফর্ম সাফ করুন",
            submit: "সংগ্রহ জমা দিন"
        },
        
        // Validation Messages
        validation: {
            required: "এই ক্ষেত্রটি প্রয়োজন",
            invalidQuantity: "অনুগ্রহ করে একটি বৈধ পরিমাণ লিখুন",
            invalidLocation: "অনুগ্রহ করে প্রথমে অবস্থান ক্যাপচার করুন"
        }
    },
    
    gu: {
        // Header
        title: "આયુરચેઇન કલેક્ટર",
        subtitle: "જડીબુટ્ટી સંગ્રહ ડેટા રેકોર્ડ કરો",
        
        // Form Labels
        collectionId: "સંગ્રહ ID",
        collectorId: "કલેક્ટર ID",
        species: "જડીબુટ્ટી પ્રજાતિ",
        quantity: "જથ્થો",
        unit: "એકમ",
        harvestMethod: "કાપણી પદ્ધતિ",
        notes: "નોંધો",
        
        // Buttons
        captureLocation: "📍 સ્થાન કેપ્ચર કરો",
        submitCollection: "✅ સંગ્રહ સબમિટ કરો",
        voiceInput: "🎤 વૉઇસ ઇનપુટ",
        languageSwitch: "🌐 ભાષા",
        
        // Status Messages
        locationCaptured: "સ્થાન સફળતાપૂર્વક કેપ્ચર કરવામાં આવ્યું",
        submittingData: "ડેટા સબમિટ કરવામાં આવી રહ્યો છે...",
        dataSubmitted: "ડેટા સફળતાપૂર્વક સબમિટ કરવામાં આવ્યો",
        networkOffline: "નેટવર્ક ઉપલબ્ધ નથી. ઓફલાઇન સેવ કર્યું.",
        networkOnline: "નેટવર્ક કનેક્ટ થયું",
        
        // Form Options
        units: {
            kg: "કિલોગ્રામ",
            g: "ગ્રામ",
            lbs: "પાઉન્ડ"
        },
        harvestMethods: {
            wild: "જંગલી સંગ્રહ",
            cultivated: "ખેતી",
            organic: "ઓર્ગેનિક"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "વૉઇસ ઇનપુટ શરૂ કરો",
            stop: "વૉઇસ ઇનપુટ બંધ કરો",
            clear: "ફોર્મ ક્લિયર કરો",
            submit: "સંગ્રહ સબમિટ કરો"
        },
        
        // Validation Messages
        validation: {
            required: "આ ફીલ્ડ જરૂરી છે",
            invalidQuantity: "કૃપા કરીને માન્ય જથ્થો દાખલ કરો",
            invalidLocation: "કૃપા કરીને પહેલા સ્થાન કેપ્ચર કરો"
        }
    },
    
    mr: {
        // Header
        title: "आयुरचेन कलेक्टर",
        subtitle: "औषधी वनस्पती संग्रह डेटा रेकॉर्ड करा",
        
        // Form Labels
        collectionId: "संग्रह ID",
        collectorId: "कलेक्टर ID",
        species: "औषधी वनस्पती प्रजाती",
        quantity: "प्रमाण",
        unit: "युनिट",
        harvestMethod: "कापणी पद्धत",
        notes: "नोट्स",
        
        // Buttons
        captureLocation: "📍 स्थान कॅप्चर करा",
        submitCollection: "✅ संग्रह सबमिट करा",
        voiceInput: "🎤 व्हॉइस इनपुट",
        languageSwitch: "🌐 भाषा",
        
        // Status Messages
        locationCaptured: "स्थान यशस्वीरित्या कॅप्चर केले",
        submittingData: "डेटा सबमिट केला जात आहे...",
        dataSubmitted: "डेटा यशस्वीरित्या सबमिट केला",
        networkOffline: "नेटवर्क उपलब्ध नाही. ऑफलाइन सेव्ह केले.",
        networkOnline: "नेटवर्क कनेक्ट झाले",
        
        // Form Options
        units: {
            kg: "किलोग्राम",
            g: "ग्राम",
            lbs: "पाउंड"
        },
        harvestMethods: {
            wild: "वन्य संग्रह",
            cultivated: "लागवड",
            organic: "सेंद्रिय"
        },
        
        // Voice Commands
        voiceCommands: {
            start: "व्हॉइस इनपुट सुरू करा",
            stop: "व्हॉइस इनपुट थांबवा",
            clear: "फॉर्म क्लिअर करा",
            submit: "संग्रह सबमिट करा"
        },
        
        // Validation Messages
        validation: {
            required: "हे फील्ड आवश्यक आहे",
            invalidQuantity: "कृपया वैध प्रमाण प्रविष्ट करा",
            invalidLocation: "कृपया प्रथम स्थान कॅप्चर करा"
        }
    },
    
    // Punjabi Translations
    pa: {
        title: "ਆਯੁਰਚੈਨ ਕਲੈਕਟਰ",
        subtitle: "ਜੜੀ-ਬੂਟੀ ਸੰਗ੍ਰਹਿ ਡੇਟਾ ਰਿਕਾਰਡ ਕਰੋ",
        
        collectionId: "ਸੰਗ੍ਰਹਿ ਆਈਡੀ",
        collectorId: "ਕਲੈਕਟਰ ਆਈਡੀ",
        species: "ਜੜੀ-ਬੂਟੀ ਪ੍ਰਜਾਤੀ",
        quantity: "ਮਾਤਰਾ",
        unit: "ਇਕਾਈ",
        harvestMethod: "ਕਟਾਈ ਵਿਧੀ",
        notes: "ਟਿੱਪਣੀਆਂ",
        
        captureLocation: "📍 ਸਥਾਨ ਕੈਪਚਰ ਕਰੋ",
        submitCollection: "✅ ਸੰਗ੍ਰਹਿ ਸਬਮਿਟ ਕਰੋ",
        voiceInput: "🎤 ਆਵਾਜ਼ ਇਨਪੁੱਟ",
        languageSwitch: "🌐 ਭਾਸ਼ਾ",
        
        locationCaptured: "ਸਥਾਨ ਸਫਲਤਾਪੂਰਵਕ ਕੈਪਚਰ ਕੀਤਾ ਗਿਆ",
        submittingData: "ਡੇਟਾ ਸਬਮਿਟ ਕਰ ਰਹੇ ਹਾਂ...",
        dataSubmitted: "ਡੇਟਾ ਸਫਲਤਾਪੂਰਵਕ ਸਬਮਿਟ ਕੀਤਾ ਗਿਆ",
        networkOffline: "ਨੈੱਟਵਰਕ ਅਣਉਪਲਬਧ। ਆਫਲਾਈਨ ਸੇਵ ਕੀਤਾ ਗਿਆ।",
        networkOnline: "ਨੈੱਟਵਰਕ ਜੁੜਿਆ ਹੋਇਆ",
        
        units: {
            kg: "ਕਿਲੋਗ੍ਰਾਮ",
            g: "ਗ੍ਰਾਮ",
            lbs: "ਪਾਉਂਡ"
        },
        harvestMethods: {
            wild: "ਜੰਗਲੀ ਸੰਗ੍ਰਹਿ",
            cultivated: "ਖੇਤੀ ਕੀਤੀ ਹੋਈ",
            organic: "ਜੈਵਿਕ"
        },
        
        voiceCommands: {
            start: "ਆਵਾਜ਼ ਇਨਪੁੱਟ ਸ਼ੁਰੂ ਕਰੋ",
            stop: "ਆਵਾਜ਼ ਇਨਪੁੱਟ ਰੋਕੋ",
            clear: "ਫਾਰਮ ਸਾਫ਼ ਕਰੋ",
            submit: "ਸੰਗ੍ਰਹਿ ਸਬਮਿਟ ਕਰੋ",
            location: "ਸਥਾਨ ਕੈਪਚਰ ਕਰੋ",
            help: "ਮਦਦ ਦਿਖਾਓ",
            language: "ਭਾਸ਼ਾ ਬਦਲੋ"
        },
        
        voicePrompts: {
            listening: "ਸੁਣ ਰਹੇ ਹਾਂ... ਹੁਣ ਬੋਲੋ",
            speakId: "ਕਿਰਪਾ ਕਰਕੇ ਕਲੈਕਟਰ ਆਈਡੀ ਬੋਲੋ",
            speakSpecies: "ਕਿਰਪਾ ਕਰਕੇ ਜੜੀ-ਬੂਟੀ ਦਾ ਨਾਮ ਬੋਲੋ",
            speakQuantity: "ਕਿਰਪਾ ਕਰਕੇ ਮਾਤਰਾ ਦੀ ਸੰਖਿਆ ਬੋਲੋ",
            speakMethod: "ਕਿਰਪਾ ਕਰਕੇ ਕਟਾਈ ਵਿਧੀ ਬੋਲੋ",
            speakNotes: "ਕਿਰਪਾ ਕਰਕੇ ਕੋਈ ਟਿੱਪਣੀ ਬੋਲੋ",
            tryAgain: "ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ",
            notUnderstood: "ਮਾਫ਼ ਕਰਨਾ, ਮੈਂ ਸਮਝਿਆ ਨਹੀਂ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ"
        },
        
        validation: {
            required: "ਇਹ ਫੀਲਡ ਜ਼ਰੂਰੀ ਹੈ",
            invalidQuantity: "ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਵੈਧ ਮਾਤਰਾ ਦਰਜ ਕਰੋ",
            invalidLocation: "ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਵੈਧ ਸਥਾਨ ਕੈਪਚਰ ਕਰੋ"
        }
    }
};

// Language detection and management
class LanguageManager {
    constructor() {
        // Ensure we have translations available
        const translationsObj = window.translations || translations;
        if (!translationsObj) {
            console.error('Translations object not available');
            this.availableLanguages = ['en'];
            this.currentLanguage = 'en';
            return;
        }
        
        this.availableLanguages = Object.keys(translationsObj);
        this.currentLanguage = this.detectLanguage();
    }
    
    detectLanguage() {
        // Check browser language
        const browserLang = navigator.language || navigator.userLanguage;
        const langCode = browserLang.split('-')[0];
        
        // Check if we support this language
        if (this.availableLanguages.includes(langCode)) {
            return langCode;
        }
        
        // Default to English
        return 'en';
    }
    
    setLanguage(langCode) {
        if (!this.availableLanguages) {
            console.error('Available languages not initialized');
            return;
        }
        
        if (this.availableLanguages.includes(langCode)) {
            this.currentLanguage = langCode;
            localStorage.setItem('ayurchain_language', langCode);
            this.updateUI();
        } else {
            console.warn('Language not available:', langCode);
        }
    }
    
    getTranslation(key) {
        const keys = key.split('.');
        const translationsObj = window.translations || translations;
        let translation = translationsObj[this.currentLanguage];
        
        for (const k of keys) {
            if (translation && translation[k]) {
                translation = translation[k];
            } else {
                // Fallback to English
                translation = translationsObj['en'];
                for (const k of keys) {
                    if (translation && translation[k]) {
                        translation = translation[k];
                    } else {
                        return key; // Return key if no translation found
                    }
                }
                break;
            }
        }
        
        return translation;
    }
    
    updateUI() {
        // Update all elements with data-translate attribute
        const elements = document.querySelectorAll('[data-translate]');
        
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.getTranslation(key);
            
            if (element.tagName === 'INPUT' && element.type === 'text') {
                element.placeholder = translation;
            } else if (element.tagName === 'SELECT') {
                // Handle select options
                const options = element.querySelectorAll('option');
                options.forEach(option => {
                    const optionKey = option.getAttribute('data-translate');
                    if (optionKey) {
                        option.textContent = this.getTranslation(optionKey);
                    }
                });
            } else {
                element.textContent = translation;
            }
        });
        
        // Update page title
        document.title = this.getTranslation('title');
    }
    
    getLanguageName(langCode) {
        const languageNames = {
            'en': 'English',
            'hi': 'हिन्दी',
            'mr': 'मराठी',
            'pa': 'ਪੰਜਾਬੀ',
            'ta': 'தமிழ்',
            'te': 'తెలుగు',
            'bn': 'বাংলা',
            'gu': 'ગુજરાતી'
        };
        return languageNames[langCode] || langCode;
    }
}

// Voice command functionality
class VoiceManager {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.currentField = null;
        this.initSpeechRecognition();
    }
    
    initSpeechRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = this.getCurrentLanguageCode();
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.handleVoiceInput(transcript);
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showVoiceError(event.error);
            };
            
            this.recognition.onend = () => {
                this.isListening = false;
                this.updateVoiceButton();
            };
        }
    }
    
    getCurrentLanguageCode() {
        const languageMap = {
            'en': 'en-IN',
            'hi': 'hi-IN',
            'mr': 'mr-IN',
            'pa': 'pa-IN',
            'ta': 'ta-IN',
            'te': 'te-IN',
            'bn': 'bn-IN',
            'gu': 'gu-IN'
        };
        const currentLang = window.languageManager?.currentLanguage || 'en';
        return languageMap[currentLang] || 'en-IN';
    }
    
    startListening(targetField = null) {
        if (!this.recognition) {
            this.showVoiceError('Speech recognition not supported');
            return;
        }
        
        this.currentField = targetField;
        this.isListening = true;
        this.updateVoiceButton();
        
        try {
            this.recognition.lang = this.getCurrentLanguageCode();
            this.recognition.start();
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            this.showVoiceError('Failed to start voice input');
        }
    }
    
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }
    
    handleVoiceInput(transcript) {
        if (this.currentField) {
            // Handle specific field input
            this.currentField.value = transcript;
            this.currentField.dispatchEvent(new Event('input'));
            
            // Show success feedback in current language
            const successMessage = window.languageManager.getTranslation('voicePrompts.listening');
            this.showVoiceFeedback(`✅ ${transcript}`);
        } else {
            // Handle voice commands
            this.processVoiceCommand(transcript.toLowerCase());
        }
        
        // Provide audio feedback
        this.playFeedbackSound();
    }
    
    processVoiceCommand(command) {
        const currentLang = window.languageManager?.currentLanguage || 'en';
        const translations = window.languageManager?.translations?.[currentLang] || {};
        
        // Get voice commands in current language
        const voiceCommands = translations.voiceCommands || {};
        
        // Map commands to actions
        const commandMap = {
            // English commands
            'submit': () => document.getElementById('submitBtn')?.click(),
            'clear': () => this.clearForm(),
            'location': () => document.getElementById('locationBtn')?.click(),
            'next': () => this.focusNextField(),
            'previous': () => this.focusPreviousField(),
            
            // Hindi commands
            'जमा करें': () => document.getElementById('submitBtn')?.click(),
            'साफ करें': () => this.clearForm(),
            'स्थान': () => document.getElementById('locationBtn')?.click(),
            
            // Marathi commands
            'सबमिट करा': () => document.getElementById('submitBtn')?.click(),
            'साफ करा': () => this.clearForm(),
            'स्थान': () => document.getElementById('locationBtn')?.click(),
            
            // Punjabi commands
            'ਸਬਮਿਟ ਕਰੋ': () => document.getElementById('submitBtn')?.click(),
            'ਸਾਫ਼ ਕਰੋ': () => this.clearForm(),
            'ਸਥਾਨ': () => document.getElementById('locationBtn')?.click()
        };
        
        // Check for exact matches first
        for (const [cmd, action] of Object.entries(commandMap)) {
            if (command.includes(cmd.toLowerCase())) {
                action();
                this.showVoiceFeedback(`✅ ${voiceCommands.submit || 'Command executed'}`);
                return;
            }
        }
        
        // If no exact match, show help
        this.showVoiceFeedback(translations.voicePrompts?.notUnderstood || 'Command not recognized');
    }
    
    clearForm() {
        document.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(field => {
            field.value = '';
        });
        
        // Show feedback in current language
        const currentLang = window.languageManager?.currentLanguage || 'en';
        const translations = window.languageManager?.translations?.[currentLang] || {};
        const clearMessage = translations.voiceCommands?.clear || 'Form cleared';
        this.showVoiceFeedback(`✅ ${clearMessage}`);
    }
    
    focusNextField() {
        const fields = Array.from(document.querySelectorAll('input, textarea, select'));
        const currentIndex = fields.indexOf(document.activeElement);
        if (currentIndex < fields.length - 1) {
            fields[currentIndex + 1].focus();
        }
    }
    
    focusPreviousField() {
        const fields = Array.from(document.querySelectorAll('input, textarea, select'));
        const currentIndex = fields.indexOf(document.activeElement);
        if (currentIndex > 0) {
            fields[currentIndex - 1].focus();
        }
    }
    
    updateVoiceButton() {
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            if (this.isListening) {
                voiceBtn.innerHTML = '🎤 Listening...';
                voiceBtn.classList.add('listening');
            } else {
                voiceBtn.innerHTML = '🎤 Voice Input';
                voiceBtn.classList.remove('listening');
            }
        }
    }
    
    showVoiceError(error) {
        const message = `Voice input error: ${error}`;
        console.error(message);
        // You can show this in a toast or alert
        this.showVoiceFeedback(message);
    }
    
    showVoiceFeedback(message) {
        // Create a temporary feedback element
        const feedback = document.createElement('div');
        feedback.className = 'voice-feedback';
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            z-index: 1000;
            font-size: 14px;
        `;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.remove();
        }, 3000);
    }
    
    playFeedbackSound() {
        // Play a simple beep sound
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
}

// Initialize global instances
// Make translations globally available
window.translations = translations;

// Initialize managers
window.languageManager = new LanguageManager();

// Initialize voice manager after language manager is ready
document.addEventListener('DOMContentLoaded', function() {
    if (!window.voiceManager) {
        window.voiceManager = new VoiceManager();
    }
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { translations, LanguageManager, VoiceManager };
}
