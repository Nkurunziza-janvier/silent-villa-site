import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Language = 'en' | 'rw'

const translations: Record<string, string> = {
  'The villa': 'Ibyerekeye Villa', Rooms: 'Ibyumba', Experiences: 'Serivisi', Gallery: 'Amafoto', 'Find us': 'Aho duherereye', Payment: 'Kwishyura',
  'Call to enquire': 'Hamagara utubaze', 'Open menu': 'Fungura menu', 'Close menu': 'Funga menu',
  'Guest house · Kigali': 'Inzu y’abashyitsi · Kigali', 'Find your': 'Shaka', 'quiet place.': 'ahantu hatuje.', 'calm retreat.': 'ikiruhuko cyiza.', 'Kigali stay.': 'aho kurara i Kigali.',
  'A peaceful escape where comfort meets calm. Settle into a quiet, welcoming space made for rest and refreshment.': 'Ahantu ho kuruhukira, ihumure rigahurira n’amahoro. Turi ahantu hatuje kandi hakwakira neza, hagenewe kuruhuka no kwisubiranya.',
  'Book your stay': 'Saba kurara', 'Explore rooms': 'Reba ibyumba', 'A little room for calm.': 'Icyumba cy’amahoro.',
  'A slower kind of stay': 'Ikiruhuko gituje', 'Space to settle.': 'Ahantu ho gutuza.', 'Room to breathe.': 'Umutuzo wo guhumeka.',
  'Welcome to Silent Villa, a peaceful escape where comfort meets calm. Enjoy your stay in a quiet, relaxing environment designed for rest and refreshment.': 'Murakaza neza kuri Silent Villa, ahantu ho kuruhukira heza kandi hatuje. Tunezererwe kubakira mu mwuka w’amahoro wagenewe kuruhuka no kwisubiranya.',
  'Escape the noise of the city and discover true comfort. Every detail is designed for relaxation, privacy, and peace of mind — your perfect home away from home in Kigali.': 'Irinde urusaku rw’umujyi maze wishimire ihumure nyakuri. Buri kantu kagenewe kuruhuka, kugira ubuzima bwite n’amahoro yo mu mutima — urugo rwawe i Kigali.',
  'Calm surroundings': 'Ahantu hatuje', 'Warm hospitality': 'Ubugwaneza', 'A Kigali welcome': 'Murakaza neza i Kigali',
  'Your room to unwind': 'Icyumba cyo kuruhukiramo', 'Rest comes naturally here.': 'Aha kuruhuka biroroshye.', 'View all rooms': 'Reba ibyumba byose', 'Ask about a room': 'Baza ibyumba',
  'Rooms could not be loaded right now. Please try again shortly.': 'Ibyumba ntibishoboye gufunguka ubu. Ongera ugerageze nyuma gato.', 'Loading available rooms…': 'Turimo gufungura ibyumba bihari…', 'There are no rooms listed right now. Please check back soon or contact Silent Villa.': 'Nta byumba bihari byashyizweho ubu. Ongera urebe nyuma cyangwa uhamagare Silent Villa.',
  'A comfortable room for a peaceful stay.': 'Icyumba cyiza cyo kuruhukiramo.', '/ night': '/ ijoro', 'Book this room': 'Saba iki cyumba',
  'Made for your kind of stay': 'Serivisi zijyanye n’urugendo rwawe', 'Stay a night.': 'Rara ijoro rimwe.', 'Stay a while.': 'Cyangwa urare igihe.', 'Short visit or longer stay, find a calmer base in Kigali.': 'Waba uje igihe gito cyangwa kirekire, hano i Kigali urahasanga ahantu hatuje.', 'Call Silent Villa': 'Hamagara Silent Villa',
  'Before you arrive': 'Mbere yo kuhagera', 'The journey is part of the stay.': 'Urugendo na rwo ni igice cy’ikiruhuko.', 'See the approach to Silent Villa before you set off, then open directions for your arrival in Kigali.': 'Reba inzira igana kuri Silent Villa mbere yo guhaguruka, maze urebe uko wagera i Kigali.', 'Get directions': 'Reba inzira', 'Tap to watch the journey': 'Kanda urebe urugendo',
  'A glimpse inside': 'Reba imbere', 'Made for the moments in between.': 'Ahantu heza ho kuruhukira.', 'Explore the rooms': 'Reba ibyumba', 'The gallery could not be loaded right now.': 'Amafoto ntashoboye gufunguka ubu.', 'Loading gallery…': 'Turimo gufungura amafoto…', 'Gallery photos will appear here when they are added by the Silent Villa team.': 'Amafoto azagaragara hano igihe azashyirwaho n’abakozi ba Silent Villa.', 'Explore the full gallery': 'Reba amafoto yose',
  'Find your way': 'Tumenye aho turi', 'A Kigali welcome awaits.': 'Turagutegereje i Kigali.', 'Find Silent Villa on KN 288 St in Kigali, or use its Google Maps Plus Code to navigate directly.': 'Silent Villa iherereye kuri KN 288 St i Kigali. Wakoresha kandi kode yayo ya Google Maps kugira ngo uhite uhagera.', 'Your destination': 'Aho ujya', 'Open directions to Silent Villa in Google Maps': 'Fungura inzira ya Silent Villa kuri Google Maps',
  'A quieter kind of stay': 'Ikiruhuko kirangwa n’amahoro', 'Your room': 'Icyumba cyawe', 'is waiting.': 'kiragutegereje.', 'Make a booking request for your Kigali visit. Our team will confirm your stay shortly.': 'Saba kubika icyumba mu gihe uzaba uri i Kigali. Abakozi bacu bazakwemeza vuba.', 'No payment required': 'Nta kwishyura bisabwa', 'Back to rooms': 'Subira ku byumba', 'Reserve your stay': 'Saba kurara', 'Booking request': 'Gusaba kubika icyumba', 'Share a few details and we’ll get back to you to confirm availability.': 'Tanga amakuru make, tuzagusubiza tukwemeza niba icyumba gihari.', 'There are no rooms available to book yet. Please contact Silent Villa directly.': 'Nta byumba byo kubika bihari ubu. Hamagara Silent Villa.', 'Choose a room': 'Hitamo icyumba', 'Select a room': 'Hitamo icyumba', 'Full name': 'Amazina yose', 'Your name': 'Amazina yawe', 'Phone number': 'Nimero ya telefoni', 'Email address': 'Imeyili', 'Check-in': 'Itariki yo kuhagera', 'Check-out': 'Itariki yo kugenda', 'Guests': 'Abashyitsi', guest: 'umushyitsi', guests: 'abashyitsi', 'Special requests': 'Ibyifuzo byihariye', optional: 'si ngombwa', 'Anything we should know before your stay?': 'Hari ikindi twamenya mbere y’uko uhagera?', 'Request to book': 'Saba kubika', 'Sending request…': 'Turimo kohereza ubusabe…', 'Your reservation is pending until confirmed by our team.': 'Ubusabe bwawe burategereje kwemezwa n’abakozi bacu.',
  'You’re one step': 'Hasigaye intambwe imwe', ' closer to a ': ' kugira ngo ugere ku', 'calmer stay.': 'kiruhuko gituje.', 'Your request is pending. The Silent Villa team will contact you to confirm availability.': 'Ubusabe bwawe burategereje. Abakozi ba Silent Villa bazaguhamagara bakwemeze niba icyumba gihari.', Done: 'Byarangiye', 'Request received': 'Ubusabe bwakiriwe', 'Your selected room': 'Icyumba wahisemo',
  'Silent Villa · Rooms': 'Silent Villa · Ibyumba', 'Make yourself': 'Itohore', 'at home.': 'nk’uri iwawe.', 'Browse our rooms and send a booking request directly to the Silent Villa team.': 'Reba ibyumba byacu maze wohereze ubusabe bwo kubika ku bakozi ba Silent Villa.', 'Rooms for your stay in Kigali.': 'Ibyumba byo kuraramo i Kigali.', 'Choose your room and book directly with Silent Villa.': 'Hitamo icyumba cyawe ugisabe kuri Silent Villa.', 'Available rooms': 'Ibyumba bihari', 'A stay made for Kigali.': 'Uburaro bwiza i Kigali.', 'Find your room at Silent Villa and book directly with our team.': 'Hitamo icyumba kuri Silent Villa maze ugisabe ku bakozi bacu.', 'Scroll to available rooms': 'Manuka urebe ibyumba bihari', 'Scroll to explore': 'Manuka urebe', 'See Silent Villa for yourself.': 'Iyumvire uko Silent Villa iteye.', 'Take a short look at the villa and picture your stay in Kigali.': 'Reba uko villa imeze maze wiyumvishe ikiruhuko cyawe i Kigali.', 'Video tour of Silent Villa': 'Amashusho yerekana Silent Villa', 'The video could not be played. Please try again.': 'Amashusho ntiyashoboye gukina. Ongera ugerageze.', 'The video could not be loaded. Please try again later.': 'Amashusho ntiyashoboye gufunguka. Ongera ugerageze nyuma.', 'Play the Silent Villa video': 'Kina amashusho ya Silent Villa', 'Play villa video': 'Kina amashusho ya villa',
  'A little help': 'Ubufasha', 'Your questions, answered.': 'Ibisubizo ku bibazo byawe.', 'Find the details you need before choosing your room.': 'Menya amakuru ukeneye mbere yo guhitamo icyumba.', 'Still have a question?': 'Uracyafite ikibazo?', 'How do I book a room?': 'Nabika icyumba nte?', 'Choose a room and submit the booking request form. The Silent Villa team will contact you to confirm your stay.': 'Hitamo icyumba wohereze ubusabe bwo kukibika. Abakozi ba Silent Villa bazaguhamagara bemeze uburaro bwawe.', 'Do I pay online when I book?': 'Nishyura kuri uru rubuga igihe nsaba kubika?', 'No. This website does not process payments. Confirm the amount and payment details directly with Silent Villa.': 'Oya. Uru rubuga ntirwakira ubwishyu. Banza wemeze amafaranga n’uburyo bwo kwishyura uvugana na Silent Villa.', 'Where is Silent Villa located?': 'Silent Villa iherereye he?', 'Silent Villa is on KN 288 St in Kigali. You can also use the Google Maps Plus Code 227V+FJ Kigali.': 'Silent Villa iherereye kuri KN 288 St i Kigali. Ushobora no gukoresha kode ya Google Maps 227V+FJ Kigali.', 'How can I contact the team?': 'Nabasha nte kuvugana n’abakozi?', 'Call 0796 899 937 or start a conversation on WhatsApp at +250 796 899 937.': 'Hamagara 0796 899 937 cyangwa wandikire kuri WhatsApp +250 796 899 937.', 'Can I change or cancel my request?': 'Nshobora guhindura cyangwa guhagarika ubusabe?', 'Please contact Silent Villa directly by phone or WhatsApp, and the team will help with your request.': 'Vugana na Silent Villa kuri telefoni cyangwa WhatsApp, abakozi bazagufasha ku busabe bwawe.',
  'Find your fit': 'Hitamo icyumba kikubereye', 'Rooms made for rest.': 'Ibyumba bigenewe kuruhuka.', 'Choose a room and send us your dates. Our team will confirm your reservation.': 'Hitamo icyumba utwoherereze amatariki. Abakozi bacu bazakwemeza ubusabe bwawe.', 'Rooms could not be loaded. Please try again in a moment.': 'Ibyumba ntibishoboye gufunguka. Ongera ugerageze nyuma gato.', 'Room listings are being prepared. Please contact us by phone to arrange your stay.': 'Turimo gutegura urutonde rw’ibyumba. Hamagara utubwire igihe ushaka kurara.', 'per night': 'buri joro', 'A comfortable, welcoming room for a peaceful stay.': 'Icyumba cyiza kandi cyakira neza, kigenewe kuruhuka.', 'Planning a visit?': 'Urateganya kuza?', 'We’ll help you find the right stay.': 'Tuzagufasha kubona icyumba kikubereye.', 'Book a room': 'Saba icyumba',
  'Silent Villa · Gallery': 'Silent Villa · Amafoto', 'A glimpse of': 'Dore uko', 'your stay.': 'uzaruhuka.', 'Explore photographs added by the Silent Villa team. Select any image to view it up close.': 'Reba amafoto yashyizweho n’abakozi ba Silent Villa. Kanda ku ifoto uyirebe neza.', 'The villa, in real life': 'Silent Villa uko imeze', 'photographs': 'amafoto',
  'A little room for calm': 'Icyumba gituje', 'Where comfort meets silence': 'Aho ihumure rihurira n’amahoro', 'Stay in Kigali': 'Rara i Kigali',
  'Find your quiet place.': 'Shaka ahantu hawe hatuje.', 'Services': 'Serivisi', 'Short Stay': 'Kurara igihe gito', 'Long Stays': 'Kurara igihe kirekire', 'Family Stays': 'Kurara n’umuryango', 'Food & Beverages': 'Ibiribwa n’ibinyobwa', 'Massage & Wellness': 'Massage n’ubuzima bwiza', 'A comfortable base for short visits and weekend escapes.': 'Ahantu heza ho kurara mu ruzinduko rugufi cyangwa muri weekend.', 'A calm, comfortable setting for longer stays, with kitchen services.': 'Ahantu hatuje kandi heza ho kumara igihe kirekire, hari na serivisi zo mu gikoni.', 'Flexible stays with comfort and privacy for the whole family.': 'Icyumba cyiza kandi cyihariye gihuje n’umuryango wose.', 'Food and beverage options during your stay.': 'Ibiribwa n’ibinyobwa mu gihe uzaba uharaye.', 'Massage and wellness to help you unwind.': 'Massage igufasha kuruhuka no kumererwa neza.',
  'The gallery could not be loaded. Please try again later.': 'Amafoto ntashoboye gufunguka. Ongera ugerageze nyuma.', 'No photos have been added to the gallery yet.': 'Nta mafoto arashyirwa mu bubiko.',
  'A simple way to pay.': 'Uburyo bworoshye bwo kwishyura.', 'Use the Silent Villa USSD code to make your payment. Please confirm the amount directly with the guest house.': 'Koresha kode ya USSD ya Silent Villa wishyure. Banza wemeze amafaranga wishyura uhamagaye inzu y’abashyitsi.', 'Questions? Call 0796 899 937': 'Ufite ikibazo? Hamagara 0796 899 937', 'Dial this USSD code': 'Kanda iyi kode ya USSD', 'Manual USSD payment. This website does not process payments automatically.': 'Kwishyura bikorwa na USSD. Uru rubuga ntirwakira ubwishyu ubwabwo.',
  'Seen enough to imagine your stay?': 'Wamaze kwiyumvisha ikiruhuko cyawe?', 'Contact the villa': 'Twandikire', 'A warm welcome starts here': 'Murakaza neza, dutangire hano', 'We’re here to help you feel at home.': 'Turi hano kugira ngo twumve umeze nk’uri iwawe.', 'Speak with Silent Villa directly about your stay, directions, or any questions before you arrive.': 'Vugana na Silent Villa ku bijyanye n’icumbi, inzira cyangwa ibindi bibazo mbere y’uko uhagera.', 'Call the villa': 'Hamagara Villa', 'Call now': 'Hamagara ubu', 'Start a conversation': 'Tangira ikiganiro', 'Message us': 'Twandikire', 'Visit Silent Villa': 'Sura Silent Villa',
  'Choose language': 'Hitamo ururimi', 'Not provided': 'Ntabwo yatanzwe', 'Silent Villa · Management': 'Silent Villa · Ubuyobozi', 'Welcome back.': 'Murakaza neza.', 'Sign in to manage your rooms, reservations, and guest notifications.': 'Injira ucunge ibyumba, ubusabe bwo kurara n’ubutumwa bw’abashyitsi.', 'Admin email': 'Imeyili y’umuyobozi', Password: 'Ijambobanga', 'Signing in…': 'Turimo kwinjira…', 'Sign in to dashboard': 'Injira ku rubuga rw’ubuyobozi', 'Secure administrator access': 'Uburenganzira bwizewe bw’umuyobozi', Workspace: 'Ibikorwa', 'All systems operational': 'Sisitemu zose zirakora', 'Bookings sync automatically with your database.': 'Ubusabe bwo kurara buhita bubikwa muri sisitemu.', 'Sign out': 'Sohoka', Overview: 'Incamake', Bookings: 'Ubusabe bwo kurara', Notifications: 'Ubutumwa', 'Good day': 'Mwaramutse', 'Sound is only available while the dashboard is open': 'Ijwi rikora igihe dashboard ifunguye gusa', 'Sound on': 'Ijwi rirakora', 'Enable sound': 'Fungura ijwi', 'Unread notifications': 'Ubutumwa butarasomwa',
  'Your property at a glance': 'Incamake y’icumbi ryawe', 'Here’s what’s happening at Silent Villa today.': 'Dore amakuru mashya kuri Silent Villa uyu munsi.', 'View bookings': 'Reba ubusabe', 'Total bookings': 'Ubusabe bwose', 'All time': 'Ibihe byose', 'Needs attention': 'Bukeneye kwitabwaho', 'Awaiting your response': 'Ubusabe bugitegereje igisubizo cyawe.', 'Confirmed stays': 'Ibyemejwe', 'Ready to welcome': 'Byiteguye kwakira abashyitsi', 'Rooms listed': 'Ibyumba biri ku rubuga', 'Recent bookings': 'Ubusabe bushya', 'Latest activity from your guests': 'Ibikorwa bishya by’abashyitsi', 'See all →': 'Reba byose →', 'Loading bookings…': 'Turimo gufungura ubusabe…', 'Stay in the loop.': 'Komeza ukurikirane amakuru.', 'Get a sound alert as soon as a new booking request arrives. Keep this dashboard open and enable sound.': 'Umva ijwi igihe ubusabe bushya buje. Komeza dashboard ifunguye kandi ufungure ijwi.', 'Sound alerts enabled': 'Amakuru y’ijwi arakora', 'Enable sound alerts': 'Fungura amakuru y’ijwi', 'Notification status': 'Imiterere y’ubutumwa', 'Bookings need your attention': 'Hari ubusabe bukeneye kwitabwaho.', 'You’re all caught up.': 'Nta butumwa bushya busigaye.',
  Guest: 'Umushyitsi', 'Room & dates': 'Icyumba n’amatariki', Status: 'Imiterere', Manage: 'Gucunga', Details: 'Ibisobanuro', Confirm: 'Emeza', Decline: 'Hakana', 'Update booking status': 'Hindura imiterere y’ubusabe', confirmed: 'Byemejwe', pending: 'Birategereje', cancelled: 'Byahagaritswe', 'No bookings to show yet.': 'Nta busabe buraboneka.', 'Booking details': 'Ibisobanuro by’ubusabe', 'View details': 'Reba ibisobanuro', 'Room rate': 'Igiciro cy’icyumba', 'No special requests provided.': 'Nta byifuzo byihariye byatanzwe.', Close: 'Funga',
  'Delete booking': 'Siba ubusabe', 'Delete this booking permanently?': 'Gusiba ubu busabe burundu?', 'This permanently removes the booking request and the guest’s details. This action cannot be undone.': 'Ibi bizakuraho ubusabe n’amakuru y’umushyitsi burundu. Ntibishobora gusubizwa inyuma.', 'Booking deleted.': 'Ubusabe bwasibwe.', 'Deleting…': 'Turimo gusiba…', 'This stay is confirmed. Deleting it will release the room for these dates.': 'Ubu busabe bwemejwe. Kubusiba bizatuma icyumba kiboneka muri aya matariki.', 'Go back': 'Subira inyuma', 'Yes, delete booking': 'Yego, siba ubusabe', 'Permanent action': 'Igikorwa kidasubirwaho', Dates: 'Amatariki', 'Booking ID': 'Nimero y’ubusabe',
  'Guest management': 'Gucunga abashyitsi', 'Review guest details and manage reservation requests.': 'Reba amakuru y’abashyitsi kandi ucunge ubusabe bwo kurara.', 'Search guest or room': 'Shakisha umushyitsi cyangwa icyumba', all: 'Byose', 'Property inventory': 'Ibyumba bihari', 'Your rooms': 'Ibyumba byawe', 'Manage what guests can discover and book.': 'Cunga ibyumba abashyitsi babona kandi bashobora gusaba.', 'Add a room': 'Ongeramo icyumba', 'Edit room details': 'Hindura amakuru y’icyumba', 'Add room details': 'Amakuru y’icyumba gishya', 'A great photo helps guests picture their stay.': 'Ifoto nziza ifasha abashyitsi kumenya uko icyumba kimeze.', 'Room name': 'Izina ry’icyumba', 'e.g. Garden suite': 'Urugero: Icyumba cy’ubusitani', 'Price per night (RWF)': 'Igiciro cy’ijoro (RWF)', Description: 'Ibisobanuro', 'Describe the room and what makes it special…': 'Sobanura icyumba n’umwihariko wacyo…', 'Room image': 'Ifoto y’icyumba', 'Optional · JPG, PNG, WebP up to 5 MB': 'Si ngombwa · JPG, PNG, WebP kugeza kuri 5 MB', 'JPG, PNG, WebP · up to 5 MB': 'JPG, PNG, WebP · kugeza kuri 5 MB', 'Leave empty to keep the current photo.': 'Siga ubusa kugira ngo ugumane ifoto iriho.', 'Show this room to guests': 'Ereka abashyitsi iki cyumba', Cancel: 'Kureka', 'Saving…': 'Turimo kubika…', 'Update room': 'Bika impinduka', 'Save room': 'Bika icyumba', 'Your room collection starts here.': 'Ibyumba byawe bizatangirira hano.', 'Add your first room to let guests start booking.': 'Ongeramo icyumba cya mbere kugira ngo abashyitsi batangire gusaba kurara.', Room: 'Icyumba', Visible: 'Kiragaragara', Hidden: 'Kirahishwe', Edit: 'Hindura', Delete: 'Siba', 'Delete this room permanently?': 'Urashaka gusiba iki cyumba burundu?', 'Please choose a room image.': 'Hitamo ifoto y’icyumba.', 'Room added and ready for booking.': 'Icyumba cyongeweho kandi gishobora gusabwa.', 'Room updated successfully.': 'Icyumba cyahinduwe neza.', 'Room deleted.': 'Icyumba cyasibwe.', 'Room has booking history. Hide it from guests by turning off its availability instead.': 'Iki cyumba gifite amateka y’ubusabe. Kugira ngo abashyitsi batakibona, hagarika ko kiboneka aho kugisiba.', 'Enter a valid room name, positive price, description, and visibility.': 'Shyiramo izina ry’icyumba, igiciro kirenze zeru, ibisobanuro n’uko kigaragara.', 'Room not found.': 'Icyumba ntikibonetse.', 'Choose a valid room.': 'Hitamo icyumba kiboneye.',
  'Activity center': 'Ibikorwa bishya', 'New booking requests appear here automatically.': 'Ubusabe bushya bwo kurara buhita bugaragara hano.', 'Mark all read': 'Shyira byose mu byasomwe', 'Nothing new just yet.': 'Nta makuru mashya arahari.', 'We’ll let you know when a guest makes a booking.': 'Tuzakumenyesha igihe umushyitsi asabye kurara.', 'New booking request from': 'Ubusabe bushya bwo kurara buvuye kuri', New: 'Bishya', new: 'bishya', total: 'byose', to: 'kugeza', 'Silent Villa admin · Booking updates refresh automatically every 12 seconds': 'Ubuyobozi bwa Silent Villa · Amakuru y’ubusabe avugururwa buri masegonda 12', 'Booking status updated.': 'Imiterere y’ubusabe yahinduwe.', 'Close sidebar': 'Funga akadirishya k’uruhande', 'Email or password is incorrect.': 'Imeyili cyangwa ijambobanga si byo.',
  'Property photography': 'Amafoto y’icumbi', 'Images added here appear on the Rooms and Gallery pages.': 'Amafoto ashyizwe hano azagaragara ku mpapuro z’ibyumba n’amafoto.', 'Add gallery image': 'Ongeramo ifoto', 'Upload property photos. JPG, PNG, and WebP files up to 5 MB are supported.': 'Shyiraho amafoto y’icumbi. JPG, PNG na WebP bigera kuri 5 MB biremewe.', 'Image title': 'Umutwe w’ifoto', 'e.g. A quiet morning at the villa': 'Urugero: Igitondo gituje kuri villa', 'Alternative text': 'Ibisobanuro by’ifoto', 'Describe the image for accessibility': 'Sobanura ifoto kugira ngo yumvikane ku bantu bose', Photo: 'Ifoto', 'Publishing…': 'Turimo gushyiraho…', 'Add to gallery': 'Ongeramo mu mafoto', 'Your gallery is ready for its first photo.': 'Amafoto yawe ategereje ifoto ya mbere.', 'Uploaded photos will show on the public Rooms and Gallery pages.': 'Amafoto yashyizweho azagaragara ku mpapuro rusange z’ibyumba n’amafoto.', 'Remove image': 'Kuraho ifoto', 'Remove this image from the gallery?': 'Urashaka gukura iyi foto mu mafoto?', 'Gallery image published.': 'Ifoto yongewe mu mafoto.', 'Gallery image removed.': 'Ifoto yakuwe mu mafoto.', 'Dismiss message': 'Hisha ubu butumwa',
  'Guest House · Nyamirambo / Kivugiza, Kigali': 'Inzu y’abashyitsi · Nyamirambo / Kivugiza, Kigali',
  'Welcome to Silent Villa in Nyamirambo / Kivugiza — a peaceful guesthouse where comfort meets calm. Reserve a room for a Short Stay (by the hour) or an Overnight / Extended Stay.': 'Murakaza neza kuri Silent Villa i Nyamirambo / Kivugiza — ahantu hatuje ho kuruhukira. Saba icyumba cy’igihe gito (ku masaha ku munsi umwe) cyangwa kurara ijoro n’igihe kirekire.',
  'Short Stay (Hourly)': 'Igihe gito (Ku masaha)',
  'Short Stay (Same-day hourly)': 'Igihe gito (Amasaha ku munsi umwe)',
  'Nightly / Long Stay': 'Kurara ijoro / Igihe kirekire',
  'Nightly & Long Stays': 'Kurara ijoro n’igihe kirekire',
  'Nightly & Long Stay': 'Kurara ijoro n’igihe kirekire',
  'Nightly Stay': 'Kurara ijoro',
  'Same-day visit · Choose hours': 'Uruzinduko rw’umunsi umwe · Hitamo amasaha',
  'Overnight or multi-day stay': 'Kurara ijoro rimwe cyangwa iminsi myinshi',
  'Select stay type': 'Hitamo ubwoko bw’ikiruhuko',
  'Date of visit': 'Itariki yo gusura',
  'Check-in hour': 'Isaha yo kuhagera',
  'Duration (hours)': 'Igihe uzamara (amasaha)',
  'Quick select arrival hour:': 'Hitamo vuba isaha yo kuhagera:',
  'Check-in date': 'Itariki yo kuhagera',
  'Check-out date': 'Itariki yo kugenda',
  'Arrival time': 'Isaha yo kuhagera',
  'Already reserved time windows on this date:': 'Amasaha yamaze gufatwa kuri iyi tariki:',
  'You can book this same room on the same day for any other non-overlapping hours.': 'Ushobora gufata iki cyumba kuri uyu munsi ku yandi masaha atagongana.',
  'Confirm your booking with MoMo Pay': 'Emeza ubusabe bwawe ukoresheje MoMo Pay',
  'After submitting, pay on': 'Nyuma yo kohereza, ishyura kuri',
  'to confirm.': 'kugira ngo wemeze.',
  'Estimated total': 'Igiteranyo cy’amafaranga',
  'Complete booking request': 'Ohereza ubusabe bwo kubika icyumba',
  'Reservation Request Received': 'Ubusabe bwawe bwakiriwe',
  'Thank you for booking with Silent Villa!': 'Murakoze gusaba icyumba kuri Silent Villa!',
  'To confirm your booking, please complete your payment using our MTN MoMo Pay code below:': 'Kugira ngo wemeze ubusabe bwawe, ishyura ukoresheje kode ya MTN MoMo Pay iri hasi:',
  'MTN MoMo Pay Confirmation Code': 'Kode ya MTN MoMo Pay yo kwemeza ubusabe',
  'Amount to pay:': 'Amafaranga yo kwishyura:',
  Dial: 'Kanda',
  'Copy code': 'Koporora kode',
  'Copied!': 'Byakoporowe!',
  Schedule: 'Igihe n’amasaha',
  Location: 'Aho duherereye',
  'Confirm on WhatsApp': 'Emeza kuri WhatsApp',
  'A Kigali welcome awaits in Nyamirambo / Kivugiza.': 'Ikaze i Kigali muri Nyamirambo / Kivugiza.',
  'Find Silent Villa in Nyamirambo / Kivugiza on KN 288 St in Kigali, or use our Google Maps Plus Code (227V+FJ Kigali) to navigate directly to the guesthouse.': 'Sanga Silent Villa i Nyamirambo / Kivugiza kuri KN 288 St i Kigali, cyangwa ukoreshe kode ya Google Maps (227V+FJ Kigali) kugira ngo uhite uhagera.',
  'Payment & Confirmation': 'Kwishyura no Kwemeza',
  'Book online · Confirm easily via MTN MoMo Pay': 'Saba kuri interineti · Emeza ukoresheje MTN MoMo Pay',
  'How do I confirm my booking payment?': 'Nemeza nte ubwishyu bw’icyumba nasabye?',
  'After submitting your booking request, confirm your reservation by paying via MTN MoMo Pay on *182*8*1*23000737#.': 'Nyuma yo kohereza ubusabe bwo kubika icyumba, bwemeze wishyura kuri MTN MoMo Pay *182*8*1*23000737#.',
  'Can multiple guests book the same room on the same day?': 'Abashyitsi barenze umwe bashobora gufata icyumba kimwe ku munsi umwe?',
  'Yes. With our Short Stay (hourly) option, you can select your preferred check-in hour and duration, allowing non-overlapping bookings on the same day.': 'Yego. Ukoresheje uburyo bw’igihe gito (ku masaha), uhitamo isaha yo kuhagera n’amasaha uzamara, bigatuma icyumba gishobora gufatwa ku yandi masaha kuri uwo munsi.',
  'Silent Villa is located in Nyamirambo / Kivugiza on KN 288 St in Kigali, Rwanda (Google Maps Plus Code: 227V+FJ Kigali).': 'Silent Villa iherereye i Nyamirambo / Kivugiza kuri KN 288 St i Kigali mu Rwanda (Google Maps Plus Code: 227V+FJ Kigali).',
  hour: 'isaha',
  hours: 'amasaha',
  night: 'ijoro',
  nights: 'amajoro',
  'Stay type': 'Ubwoko bw’ikiruhuko',
  'Private Suite': 'Icyumba cyihariye',
  'High-speed Wi-Fi': 'Wi-Fi yihuta',
  'Breakfast & Coffee': 'Ifunguro rya mu gitondo & Ikawa',
  Available: 'Kirahari',
  'To confirm your booking, please complete your payment on:': 'Kugira ngo wemeze ubusabe bwawe, ishyura kuri:',
  'Select your check-in hour & duration': 'Hitamo isaha yo kuhagera n’amasaha uzamara',
  'Short Stay · Date & Hours': 'Igihe gito · Itariki n’Amasaha',
  'Nightly & Long Stays · Dates & Arrival Time': 'Kurara ijoro · Amatariki n’Isaha yo kuhagera',
  'Choose Short Stay (Same-day hourly) or Nightly & Long Stays below. Same-day bookings are available for different hours.': 'Hitamo Igihe gito (ku masaha ku munsi umwe) cyangwa Kurara ijoro hasi. Ushobora gufata icyumba ku munsi umwe ku masaha atandukanye.',
  'Room photo': 'Ifoto y’icyumba',
  'short stay': 'igihe gito',
  stay: 'igihe',
  'Direct Reservation': 'Kubika icyumba ako kanya',
  'Flexible Stays': 'Iminsi n’amasaha byoroshye',
  'Reserve online or contact our reception team directly': 'Saba kuri interineti cyangwa uvugane n’abakozi bacu ako kanya',
  'Guest House · Kigali': 'Inzu y’abashyitsi · Kigali',
  Home: 'Ahabanza',
  'Quick Links': 'Aho ugera vuba',
  Contact: 'Twandikire',
  'Staff Login': 'Kwinjira kw’abakozi',
  'Check Room Availability': 'Reba niba icyumba gihari',
  'Guest stories': 'Inkuru z’abashyitsi',
  'Loved by our guests.': 'Bakunzwe n’abashyitsi bacu.',
  'Real words from people who stayed with us in Kigali.': 'Amagambo nyayo y’abantu bacumbitse iwacu i Kigali.',
  'guest reviews': 'ibitekerezo by’abashyitsi',
  'Write a review': 'Andika igitekerezo',
  'Reviews are hosted on Google Maps.': 'Ibitekerezo biba kuri Google Maps.',
  'Response from the owner': 'Igisubizo cya nyir’inzu',
  'Recent guest': 'Umushyitsi wa vuba',
  'Just now': 'Ubu',
  '6 months ago': 'Hashize amezi 6',
  'Welcome to Silent Villa…': 'Murakaza neza kuri Silent Villa…',
  'Preparing your quiet escape…': 'Dutegura ikiruhuko cyawe gituje…',
  'Where comfort meets silence…': 'Aho ihumure rihurira n’amahoro…',
}

type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void; t: (text: string) => string }
const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => localStorage.getItem('silent-villa-language') === 'rw' ? 'rw' : 'en')
  const setLanguage = (next: Language) => {
    localStorage.setItem('silent-villa-language', next)
    setLanguageState(next)
  }
  useEffect(() => { document.documentElement.lang = language }, [language])
  const value = useMemo<LanguageContextValue>(() => ({ language, setLanguage, t: (text) => language === 'rw' ? (translations[text] || text) : text }), [language])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider')
  return context
}

export function LanguageSwitch({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  const { language, setLanguage } = useLanguage()
  return (
    <div
      role="group"
      aria-label="Choose language"
      className={`inline-flex items-center rounded-lg border p-0.5 text-xs ${
        light ? 'border-slate-200 bg-slate-100' : 'border-white/20 bg-white/10'
      } ${compact ? '' : 'shrink-0'}`}
    >
      <button
        type="button"
        lang="en"
        aria-label="English"
        title="English"
        aria-pressed={language === 'en'}
        onClick={() => setLanguage('en')}
        className={`rounded-md px-2.5 py-1.5 transition ${
          language === 'en'
            ? 'bg-brand-teal font-semibold text-white shadow-xs'
            : light
              ? 'text-slate-600 hover:text-slate-900'
              : 'text-slate-200 hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        lang="rw"
        aria-label="Kinyarwanda"
        title="Kinyarwanda"
        aria-pressed={language === 'rw'}
        onClick={() => setLanguage('rw')}
        className={`rounded-md px-2.5 py-1.5 transition ${
          language === 'rw'
            ? 'bg-brand-teal font-semibold text-white shadow-xs'
            : light
              ? 'text-slate-600 hover:text-slate-900'
              : 'text-slate-200 hover:text-white'
        }`}
      >
        RW
      </button>
    </div>
  )
}
