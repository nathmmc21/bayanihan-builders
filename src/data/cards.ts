import type { MysteryCard, QuestionCard, TriviaQuestion } from '../types/game';
import { TRIVIA_QUESTIONS } from './trivia';

// All 54 Official Question Cards (16 Difficult +₱100, 18 Average +₱50, 20 Easy +₱20)
const BASE_QUESTION_DECK: QuestionCard[] = [
  // Sheet 1 (9 Difficult: +₱100)
  { id: 'q1', difficulty: 'Difficult', reward: 100, question: 'Baptism ceremonies often involves godparents and community feasting.', options: ['Kumpisal', 'Komunyon', 'Binyag'], answer: 'Binyag' },
  { id: 'q2', difficulty: 'Difficult', reward: 100, question: 'A post-wakening feast after a funeral, often with food and prayer.', options: ['Kalas', 'Salubong', 'Burol'], answer: 'Kalas' },
  { id: 'q3', difficulty: 'Difficult', reward: 100, question: 'A word used in some parts of the Philippines, especially in Visayas and Mindanao, referring to "ring" in English.', options: ['Palasingsingan', 'Manikala', "T'nalak"], answer: 'Manikala' },
  { id: 'q4', difficulty: 'Difficult', reward: 100, question: 'A traditional Filipino dance in Bulacan, performed as a prayer to three saints for fertility, hope, or thanksgiving.', options: ['Lapay Bantigue', 'Sayaw sa Obando', 'Pandanggo sa Ilaw'], answer: 'Sayaw sa Obando' },
  { id: 'q5', difficulty: 'Difficult', reward: 100, question: 'A practice of writing messages on rice grains for love or prayers.', options: ['Pangangayaw', 'Pamalay', 'Palay-malay'], answer: 'Pamalay' },
  { id: 'q6', difficulty: 'Difficult', reward: 100, question: 'A procession reenacting the finding of the Holy Cross.', options: ['Pista ng Birheng Maria', 'Pista ng Santacruzan', 'Pista ng Itim na Nazareno'], answer: 'Pista ng Santacruzan' },
  { id: 'q7', difficulty: 'Difficult', reward: 100, question: 'A ritual in Bibiclat, Nueva Ecija, where people cover themselves in mud to show devotion during a fiesta.', options: ['Buhanging Tao', 'Taong Putik', 'Taong kayumanggi'], answer: 'Taong Putik' },
  { id: 'q8', difficulty: 'Difficult', reward: 100, question: "A Pangasinan's bamboo-based musical tradition where bamboo instruments create rhythmic beats, often used in rituals and celebrations.", options: ['Kaway-Kawayan', 'Binatbatan', 'Awit at Sayawan'], answer: 'Binatbatan' },
  { id: 'q9', difficulty: 'Difficult', reward: 100, question: 'A Filipino mythical creature with headless black carabao pulling a cart, seen as a death omen.', options: ['Berberoka', 'Karkarison', 'Sigbin'], answer: 'Karkarison' },

  // Sheet 2 (4 Average: +₱50, 5 Difficult: +₱100)
  { id: 'q10', difficulty: 'Average', reward: 50, question: 'What is the name of the traditional Filipino boat?', options: ['Tabayan', 'Balsa', 'Balangay'], answer: 'Balangay' },
  { id: 'q11', difficulty: 'Average', reward: 50, question: 'What is the term for the Filipino concept of respect for elders?', options: ['Pakikipagkapwa', 'Pakikisama', 'Paggalang'], answer: 'Paggalang' },
  { id: 'q12', difficulty: 'Average', reward: 50, question: 'What is the term for the Filipino concept of cooperation?', options: ['Malasakit', 'Damayan', 'Pakikisama'], answer: 'Damayan' },
  { id: 'q13', difficulty: 'Average', reward: 50, question: 'What is the name of the traditional Filipino tattoo art?', options: ['Tintahan', 'Batok', 'Tusok'], answer: 'Batok' },
  { id: 'q14', difficulty: 'Difficult', reward: 100, question: 'In Batangas, it is a communal rice-pounding ritual done with large wooden mortars and pestles.', options: ['Tugaan', 'Tugtugan', 'Tultugan'], answer: 'Tultugan' },
  { id: 'q15', difficulty: 'Difficult', reward: 100, question: 'A traditional celebration in Cordillera, involving rituals, dances, and feasting for community bonding and thanksgiving.', options: ['Begnas', 'Punnuk', 'Cañao'], answer: 'Cañao' },
  { id: 'q16', difficulty: 'Difficult', reward: 100, question: 'A Filipino superstition that forbids two close relatives from having major life events (like weddings) in the same year, believing it brings bad luck.', options: ['Dalaw', 'Sukob', 'Segunda-Mano'], answer: 'Sukob' },
  { id: 'q17', difficulty: 'Difficult', reward: 100, question: 'A traditional Filipino racing game that uses bamboo stilts.', options: ['Patintero', 'Tiyakad', 'Tawid-Tawid'], answer: 'Tiyakad' },
  { id: 'q18', difficulty: 'Difficult', reward: 100, question: 'Some towns have this games during fiestas, symbolizing community strength.', options: ['Sack racing', 'Luksong Baka', 'Tug-of-War'], answer: 'Tug-of-War' },

  // Sheet 3 (8 Average: +₱50, 1 Difficult: +₱100)
  { id: 'q19', difficulty: 'Average', reward: 50, question: 'A sacred embroidery tradition where designs are believed to come from dreams, serving as messages from ancestors.', options: ['Suyam', 'Burda', 'Habi'], answer: 'Suyam' },
  { id: 'q20', difficulty: 'Difficult', reward: 100, question: 'Giving gifts or money to less fortunate families during Christmas.', options: ['Abuloy', 'Ampao', 'Pamasko'], answer: 'Abuloy' },
  { id: 'q21', difficulty: 'Average', reward: 50, question: 'A tradition where people visit cemeteries to honor deceased loved ones with prayers, flowers, and candles.', options: ['Pagagayak', 'Pangangaluluwa', 'Pagluluksa'], answer: 'Pangangaluluwa' },
  { id: 'q22', difficulty: 'Average', reward: 50, question: 'A large communal dwelling that once served as the social and spiritual center of the community, now disappearing due to modern housing.', options: ['Balay-lipot', 'Balay-Balayan', 'Balaylakoy'], answer: 'Balaylakoy' },
  { id: 'q23', difficulty: 'Average', reward: 50, question: 'What is the name of the traditional Filipino instrument made from a gourd?', options: ['Kampana', 'Palendag', 'Kulintang'], answer: 'Kulintang' },
  { id: 'q24', difficulty: 'Average', reward: 50, question: 'What is the term for the traditional Filipino method of storytelling?', options: ['Chismis', 'Kwentuhan', 'Kwentong Bayan'], answer: 'Kwentong Bayan' },
  { id: 'q25', difficulty: 'Average', reward: 50, question: 'What is the term for the Filipino concept of reciprocity?', options: ['Kabayaran', 'Utang na loob', 'Balik-Tanaw'], answer: 'Utang na loob' },
  { id: 'q26', difficulty: 'Average', reward: 50, question: 'What is the name of the Filipino folk dance involving wooden seats?', options: ['Sayaw sa Upuan', 'Sayaw sa Bangko', 'Sayaw ng Kawayan'], answer: 'Sayaw sa Bangko' },
  { id: 'q27', difficulty: 'Average', reward: 50, question: 'What is the name of the traditional Filipino wedding custom?', options: ['Panliligaw', 'Harana', 'Pamamanhikan'], answer: 'Pamamanhikan' },

  // Sheet 4 (6 Average: +₱50, 2 Easy: +₱20, 1 Difficult: +₱100)
  { id: 'q28', difficulty: 'Average', reward: 50, question: 'What is the name of the traditional Filipino instrument with a single string?', options: ['Gitgit', 'Suling', 'Kudyapi'], answer: 'Kudyapi' },
  { id: 'q29', difficulty: 'Average', reward: 50, question: "A belief that a pregnant woman's cravings should be satisfied to avoid birthmarks or other effects on the baby.", options: ['Paglilihi', 'Pagluluwa', 'Pagliliw'], answer: 'Paglilihi' },
  { id: 'q30', difficulty: 'Average', reward: 50, question: 'An art technique that blends sgraffito and layering to create intricate religious and decorative images, now considered a "lost art"?', options: ['Kut-Kut', 'Graffiti', 'Pagbuburda'], answer: 'Kut-Kut' },
  { id: 'q31', difficulty: 'Average', reward: 50, question: 'A ritual using alum for protection, diagnosis of illnesses, or warding off bad spirits.', options: ['Pagtatawas', 'Kulam', 'Pagdiwata'], answer: 'Pagtatawas' },
  { id: 'q32', difficulty: 'Average', reward: 50, question: 'Traditional female shamans who acted as spiritual leaders.', options: ['Babaylan', 'Diwata', 'Mambabarang'], answer: 'Babaylan' },
  { id: 'q33', difficulty: 'Average', reward: 50, question: 'Ancient Visayan practice of body painting and tattooing.', options: ['Pintados Festival', 'Moriones Festival', 'Kadaw Festival'], answer: 'Pintados Festival' },
  { id: 'q34', difficulty: 'Easy', reward: 20, question: 'Games like Patintero, Tumbang Preso, and Luksong Tinik played by children, reflecting Filipino creativity and community.', options: ['Larong Pambansa', 'Larong Bayan', 'Laro ng Lahi'], answer: 'Laro ng Lahi' },
  { id: 'q35', difficulty: 'Easy', reward: 20, question: 'A traditional dance from the Tausug people, characterized by graceful hand and arm movements, often performed at celebrations.', options: ['Pangalay', 'Lapay', 'Kariñosa'], answer: 'Pangalay' },
  { id: 'q36', difficulty: 'Difficult', reward: 100, question: 'A ritual in Ilocos to ward off evil spirits and bring good fortune.', options: ['Santilmo', 'Agbannawag', 'White lady'], answer: 'Agbannawag' },

  // Sheet 5 (9 Easy: +₱20)
  { id: 'q37', difficulty: 'Easy', reward: 20, question: 'What is the name of the traditional Filipino courtship ritual?', options: ['Harana', 'Panliligaw', 'Abot-Kamay'], answer: 'Harana' },
  { id: 'q38', difficulty: 'Easy', reward: 20, question: 'Using candle wax drippings to predict future events or fortunes.', options: ['Pangbabarang', 'Panghuhula sa kandila', 'Panggagamot'], answer: 'Panghuhula sa kandila' },
  { id: 'q39', difficulty: 'Easy', reward: 20, question: 'A harvest festival where houses are decorated with colorful kiping and agricultural produce, honoring San Isidro Labrador.', options: ['Ati-Atihan Festival', 'Pahiyas Festival', 'Dinagyang Festival'], answer: 'Pahiyas Festival' },
  { id: 'q40', difficulty: 'Easy', reward: 20, question: 'It is a traditional and respectful way of greeting elders.', options: ['Pagmamano', 'Saludo', 'Pagpupugay'], answer: 'Pagmamano' },
  { id: 'q41', difficulty: 'Easy', reward: 20, question: 'A community effort to help someone move houses, not just limited to physical houses but also in workplaces.', options: ['Lipat-bahay', 'Bahay-bahayan', 'Bayanihan'], answer: 'Bayanihan' },
  { id: 'q42', difficulty: 'Easy', reward: 20, question: 'It is the term for the Filipino Traditional Healer.', options: ['Dok Aga', 'Albularyo', 'Manggagamot'], answer: 'Albularyo' },
  { id: 'q43', difficulty: 'Easy', reward: 20, question: 'A practice of "white magic" for healing and protection, involving rituals and prayers.', options: ['Obrang Puti', 'Mahikang Liwanag', 'Mahiwagang puti'], answer: 'Obrang Puti' },
  { id: 'q44', difficulty: 'Easy', reward: 20, question: 'In some regions, drinking coconut wine is part of social and celebratory gatherings, often with traditional toasts.', options: ['Lambanog Drinking', 'Tubig Drinking', 'Alak Drinking'], answer: 'Lambanog Drinking' },
  { id: 'q45', difficulty: 'Easy', reward: 20, question: 'Using the national flower in religious and cultural offerings, symbolizing purity and devotion.', options: ['Gumamela Offering', 'Sampaguita Offering', 'Ilang-Ilang Offering'], answer: 'Sampaguita Offering' },

  // Sheet 6 (9 Easy: +₱20)
  { id: 'q46', difficulty: 'Easy', reward: 20, question: 'The tradition of bringing home gifts or treats for family and friends after traveling, symbolizing thoughtfulness and connection.', options: ['Pamasko', 'Pasalubong', 'Handog na regalo'], answer: 'Pasalubong' },
  { id: 'q47', difficulty: 'Easy', reward: 20, question: 'Folk practices of witchcraft or sorcery, with kulam involving spells and barang involving insects or objects for harm.', options: ['Kulam', 'Panghihilot', 'Panggagamot'], answer: 'Kulam' },
  { id: 'q48', difficulty: 'Easy', reward: 20, question: 'A ritual using alum (tawas) to diagnose and ward off illnesses or bad spirits. The alum is melted and its shape when cooled is interpreted.', options: ['Pambabarang', 'Panghihilot', 'Pagtatawas'], answer: 'Pagtatawas' },
  { id: 'q49', difficulty: 'Easy', reward: 20, question: 'A phrase said to ask permission from environmental spirits before passing by their dwelling, to avoid offense.', options: ['Padaan po', 'Tabi-tabi po', 'Pasintabi po'], answer: 'Tabi-tabi po' },
  { id: 'q50', difficulty: 'Easy', reward: 20, question: 'Writing messages on water surfaces (like ponds) during rituals for intentions to flow and manifest.', options: ['Pangbabarang', 'Panggagamot', 'Pamalay sa tubig'], answer: 'Pamalay sa tubig' },
  { id: 'q51', difficulty: 'Easy', reward: 20, question: 'Using patterns of leaves or their movements in wind for predictions.', options: ['Pangbabarang', 'Panghuhula sa dahon', 'Panghuhula sa baraha'], answer: 'Panghuhula sa dahon' },
  { id: 'q52', difficulty: 'Easy', reward: 20, question: "On All Souls' Day, some communities perform rituals to guide souls to heaven, including offering food and prayers.", options: ['Pangangaluluwa sa undas', 'Pagaalay', 'Pangbabarang'], answer: 'Pangangaluluwa sa undas' },
  { id: 'q53', difficulty: 'Easy', reward: 20, question: 'Ancient indigenous practice of revering ancestral spirits or nature deities through offerings and rituals.', options: ['Pangbabarang', 'Pagaalay', 'Pagsamba sa anito'], answer: 'Pagsamba sa anito' },
  { id: 'q54', difficulty: 'Easy', reward: 20, question: 'A practice of whispering prayers or intentions to objects (like stones or herbs) for protection or healing.', options: ['Pangbabarang', 'Panggagamot', 'Bulong'], answer: 'Bulong' },
];

const getQuestionNumber = (card: TriviaQuestion) => Number(card.id.slice(1));

// Split the supplied set by alternating IDs so both decks cover the full range of categories.
export const TRIVIA_CARDS: TriviaQuestion[] = TRIVIA_QUESTIONS.filter((card) => getQuestionNumber(card) % 2 === 1);

// The new Question cards use the existing middle reward because the supplied data has no difficulty or reward field.
const ADDED_QUESTION_CARDS: QuestionCard[] = TRIVIA_QUESTIONS
  .filter((card) => getQuestionNumber(card) % 2 === 0)
  .map((card) => ({
    id: `added-${card.id}`,
    difficulty: 'Average',
    reward: 50,
    question: card.question,
    options: [...card.choices],
    answer: card.choices[card.answerIndex],
    category: card.category,
    region: card.region,
    explanation: card.explanation,
    shuffleOptions: true,
  }));

export const QUESTION_DECK: QuestionCard[] = [...BASE_QUESTION_DECK, ...ADDED_QUESTION_CARDS];
const MYSTERY_MONEY_CARDS: MysteryCard[] = [
  { id: 'e01', kind: 'gain', title: 'Harvest festival!', text: 'Your palay fields do well. Collect ₱150.', amount: 150 },
  { id: 'e02', kind: 'gain', title: 'You sold sampaguita garlands at the plaza.', text: 'Collect ₱80.', amount: 80 },
  { id: 'e03', kind: 'gain', title: 'Your banig weaving wins first prize at the town fair.', text: 'Collect ₱120.', amount: 120 },
  { id: 'e04', kind: 'gain', title: 'A great day of fishing from your bangka!', text: 'Collect ₱100.', amount: 100 },
  { id: 'e05', kind: 'lose', title: 'A typhoon damages your roof.', text: 'Pay ₱120 to the bank.', amount: 120 },
  { id: 'e06', kind: 'lose', title: 'Your jeepney needs repairs.', text: 'Pay ₱80 to the bank.', amount: 80 },
  { id: 'e08', kind: 'lose', title: 'Market day!', text: 'You buy too many mangoes. Pay ₱50 to the bank.', amount: 50 },
];

export const MYSTERY_DECK: Array<TriviaQuestion | MysteryCard> = [...TRIVIA_CARDS, ...MYSTERY_MONEY_CARDS];
