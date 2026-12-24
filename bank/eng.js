/* Английский язык: наборы заданий и сборка вариантов ЕГЭ (задания 10–36) и ОГЭ (задания 12–34).
   Тексты и задания составлены для EGEready. Варианты собираются из наборов ниже; сборка детерминированная. */
(() => {
  const GAP = '__________';

  // грамматика: предложение, опорное слово, ответ(ы)
  const GRAMMAR = [
    ['My sister _ in London since 2019.', 'LIVE', 'has lived|has been living'], ['This castle _ in the 12th century.', 'BUILD', 'was built'],
    ['It was the _ day of my life.', 'GOOD', 'best'], ['There are three _ in the garden.', 'CHILD', 'children'],
    ['If I _ you, I would accept the offer.', 'BE', 'were|was'], ['When I came home, my brother _ a film.', 'WATCH', 'was watching'],
    ['She asked me where I _ .', 'LIVE', 'lived'], ['This is the _ building in the city.', 'TALL', 'tallest'],
    ['Our team won the _ place.', 'TWO', 'second'], ['I wish I _ more free time.', 'HAVE', 'had'],
    ['The letter _ yesterday.', 'SEND', 'was sent'], ['Look! It _ .', 'SNOW', 'is snowing|\'s snowing'],
    ['Tom runs _ than his brother.', 'FAST', 'faster'], ['By the time we arrived, the film _ .', 'START', 'had started|had already started'],
    ['They gave _ a warm welcome.', 'WE', 'us'], ['Those books are _ .', 'THEY', 'theirs'],
    ['She _ to school every day.', 'GO', 'goes'], ['We _ dinner when the phone rang.', 'HAVE', 'were having'],
    ['English _ all over the world.', 'SPEAK', 'is spoken'], ['I have never _ such a beautiful sunset.', 'SEE', 'seen'],
    ['This exercise is _ than the previous one.', 'EASY', 'easier'], ['Next year my brother _ eighteen.', 'BE', 'will be|\'ll be'],
    ['I saw two _ in the kitchen.', 'MOUSE', 'mice'], ['It is the _ film I have ever seen.', 'BAD', 'worst'],
    ['Mary hurt _ while cooking.', 'SHE', 'herself'], ['The dog wagged _ tail.', 'IT', 'its'],
    ['On the _ day of the trip it rained.', 'THREE', 'third'], ['The windows _ every week.', 'CLEAN', 'are cleaned'],
    ['He said that he _ the book already.', 'READ', 'had read'], ['While she _ , the lights went out.', 'COOK', 'was cooking'],
    ['My father _ smoking five years ago.', 'STOP', 'stopped'], ['A lot of _ live in this forest.', 'WOLF', 'wolves'],
    ['She speaks English _ than me.', 'GOOD', 'better'], ['I _ my keys. I can\'t find them anywhere.', 'LOSE', 'have lost|\'ve lost'],
    ['The new bridge _ next year.', 'OPEN', 'will be opened|will open'], ['This is _ house. We bought it last year.', 'WE', 'our'],
    ['If it _ tomorrow, we will stay at home.', 'RAIN', 'rains'], ['He was the _ person to arrive.', 'ONE', 'first'],
    ['My grandmother _ in a village when she was a child.', 'LIVE', 'lived'], ['Both _ were very polite.', 'MAN', 'men'],
    ['The more you read, the _ you know.', 'MUCH', 'more'], ['She _ English for five years before she moved to Canada.', 'STUDY', 'had studied|had been studying'],
    ['The cake _ by my mum yesterday.', 'MAKE', 'was made'], ['He can\'t come because he _ his homework now.', 'DO', 'is doing|\'s doing'],
    ['I brushed my _ and went to bed.', 'TOOTH', 'teeth'], ['I enjoy _ to music.', 'LISTEN', 'listening'],
    ['She _ her room yet.', 'NOT CLEAN', 'hasn\'t cleaned|has not cleaned|hasnt cleaned'], ['We _ to the cinema yesterday.', 'NOT GO', 'didn\'t go|did not go|didnt go'],
    ['My brother _ coffee.', 'NOT LIKE', 'doesn\'t like|does not like|doesnt like'], ['The story _ by a famous writer.', 'WRITE', 'was written'],
    ['It\'s the _ way to the station.', 'SHORT', 'shortest'], ['She gave _ a present.', 'I', 'me'],
    ['This bag is _ .', 'I', 'mine'], ['He _ here since morning.', 'WAIT', 'has been waiting|has waited'],
    ['Many trees _ during the storm last night.', 'DAMAGE', 'were damaged'], ['I _ you as soon as I arrive.', 'CALL', 'will call|\'ll call'],
    ['The _ of the trees turn yellow in autumn.', 'LEAF', 'leaves'], ['It was _ than I expected.', 'DIFFICULT', 'more difficult'],
    ['My _ birthday is in May.', 'MOTHER', 'mother\'s|mothers'], ['They _ football when it started to rain.', 'PLAY', 'were playing'],
    ['He _ a letter at the moment.', 'WRITE', 'is writing|\'s writing'], ['The _ month of the year is December.', 'TWELVE', 'twelfth'],
    ['Several _ work in this office.', 'WOMAN', 'women'], ['She told _ about her trip.', 'THEY', 'them'],
    ['The museum _ by thousands of tourists every year.', 'VISIT', 'is visited'], ['I would help you if I _ time.', 'HAVE', 'had'],
    ['He _ his leg last winter.', 'BREAK', 'broke'], ['It is the _ river in Europe.', 'LONG', 'longest'],
    ['She usually _ up at seven.', 'GET', 'gets'], ['We _ each other since childhood.', 'KNOW', 'have known|\'ve known'],
    ['The film _ before we got to the cinema.', 'BEGIN', 'had begun'], ['There were a lot of _ on the farm.', 'SHEEP', 'sheep'],
    ['He is _ at maths than his sister.', 'BAD', 'worse'], ['I think it _ tomorrow.', 'RAIN', 'will rain|\'ll rain'],
    ['They looked at _ in the mirror.', 'THEY', 'themselves'], ['The room _ at the moment.', 'PAINT', 'is being painted'],
    ['The shop _ at nine every morning.', 'OPEN', 'opens'], ['Yesterday I _ an old friend in the street.', 'MEET', 'met'],
    ['This is the _ story I have ever heard.', 'FUNNY', 'funniest'], ['The children _ to bed early yesterday.', 'GO', 'went'],
    ['My phone _ last week.', 'STEAL', 'was stolen'], ['He drives _ than his father.', 'CAREFULLY', 'more carefully'],
    ['It\'s _ turn to wash the dishes.', 'YOU', 'your'], ['I _ in this town all my life.', 'LIVE', 'have lived|\'ve lived|have been living'],
  ];

  // словообразование
  const WORDS = [
    ['He is a famous _ .', 'SCIENCE', 'scientist'], ['The weather was _ , so we spent all day outside.', 'WONDER', 'wonderful'],
    ['She smiled _ when she saw the present.', 'HAPPY', 'happily'], ['It was an _ journey; I still remember every day of it.', 'FORGET', 'unforgettable'],
    ['The _ of the city is about a million.', 'POPULATE', 'population'], ['He is very _ and always has new ideas.', 'CREATE', 'creative'],
    ['It\'s _ to swim here because of the strong current.', 'DANGER', 'dangerous'], ['Thank you for your _ .', 'KIND', 'kindness'],
    ['The film was so _ that I fell asleep.', 'BORE', 'boring'], ['She is a talented _ and plays the violin.', 'MUSIC', 'musician'],
    ['We had a long _ about the plan.', 'DISCUSS', 'discussion'], ['The task seemed _ , but we managed to do it.', 'POSSIBLE', 'impossible'],
    ['He was _ to find his keys and had to call his wife.', 'ABLE', 'unable'], ['The _ to the museum is on the left.', 'ENTER', 'entrance'],
    ['It was a warm _ day.', 'SUN', 'sunny'], ['She made a quick _ and never regretted it.', 'DECIDE', 'decision'],
    ['He works as a _ from French into English.', 'TRANSLATE', 'translator'], ['Reading is very _ for learning new words.', 'USE', 'useful'],
    ['The teacher was _ with our results.', 'PLEASE', 'pleased'], ['It was _ cold in the mountains.', 'EXTREME', 'extremely'],
    ['I have a good _ with my parents.', 'RELATION', 'relationship'], ['We admired the _ of the lake.', 'BEAUTIFUL', 'beauty'],
    ['He is a _ person; everyone trusts him.', 'RELY', 'reliable'], ['The _ of the school orchestra was very exciting.', 'PERFORM', 'performance'],
    ['She is _ in history.', 'INTEREST', 'interested'], ['They live in _ and can hardly buy food.', 'POOR', 'poverty'],
    ['We need more _ about the trip.', 'INFORM', 'information'], ['He spoke _ so as not to wake the baby.', 'QUIET', 'quietly'],
    ['It was a _ mistake: he didn\'t check his work.', 'CARE', 'careless'], ['The _ of this bridge took two years.', 'CONSTRUCT', 'construction'],
    ['She became a _ writer and sold millions of books.', 'SUCCESS', 'successful'], ['His _ surprised everyone: nobody expected him so early.', 'ARRIVE', 'arrival'],
    ['The _ lasted two hours.', 'MEET', 'meeting'], ['Tourism is important for the _ of the region.', 'DEVELOP', 'development'],
    ['The _ of the film is unknown.', 'DIRECT', 'director'], ['Life in this village is quiet and _ .', 'PEACE', 'peaceful'],
    ['He looked at me _ and left the room.', 'ANGRY', 'angrily'], ['It is _ to be late for a meeting.', 'POLITE', 'impolite'],
    ['The _ between the two towns is 30 km.', 'DISTANT', 'distance'], ['She has a large _ of stamps.', 'COLLECT', 'collection'],
    ['Many _ visit the city every summer.', 'TOUR', 'tourists'], ['The cake was very _ .', 'TASTE', 'tasty'],
    ['It is _ to cheat in exams.', 'HONEST', 'dishonest'], ['The _ of the telephone changed our lives.', 'INVENT', 'invention'],
    ['Both _ of our team scored a goal.', 'PLAY', 'players'], ['She felt _ before the exam.', 'NERVE', 'nervous'],
    ['_ , we missed the train and had to wait for two hours.', 'FORTUNATE', 'unfortunately'], ['Breaking a leg is a _ experience.', 'PAIN', 'painful'],
    ['He gave a short _ of the rules.', 'EXPLAIN', 'explanation'], ['I need your _ with this heavy box.', 'ASSIST', 'assistance'],
    ['He is the _ of this company.', 'OWN', 'owner'], ['The exam was _ easy.', 'SURPRISE', 'surprisingly'],
    ['She is a _ and writes for a newspaper.', 'JOURNAL', 'journalist'], ['Regular exercise is good for your _ .', 'HEALTHY', 'health'],
    ['The answer was _ , so he lost a point.', 'CORRECT', 'incorrect'], ['We were amazed by the _ of the mountains.', 'HIGH', 'height'],
    ['The fireman showed great _ .', 'BRAVE', 'bravery'], ['The _ of this novel was born in 1890.', 'WRITE', 'writer'],
    ['It was a _ evening with old friends.', 'PLEASE', 'pleasant'], ['There is a big _ between these two words.', 'DIFFER', 'difference'],
    ['She is very _ to animals.', 'FRIEND', 'friendly'], ['The team needs a good _ .', 'LEAD', 'leader'],
    ['His physical _ helped him to win.', 'STRONG', 'strength'], ['The village is _ beautiful.', 'REAL', 'really'],
    ['She has great _ in music.', 'ABLE', 'ability'], ['The lesson was fun and _ .', 'EDUCATE', 'educational'],
    ['What is the _ of this word?', 'MEAN', 'meaning'], ['The _ of the bag is five kilos.', 'WEIGH', 'weight'],
    ['Children need love and _ .', 'PROTECT', 'protection'], ['She answered _ and thanked us for the question.', 'POLITE', 'politely'],
    ['The _ sky was full of stars.', 'CLOUD', 'cloudless'], ['It was the greatest _ of the century.', 'DISCOVER', 'discovery'],
    ['He is a _ driver and never has accidents.', 'CARE', 'careful'],
  ];

  // лексика: предложение, варианты, первым стоит верный
  const LEXIS = [
    ['She _ me that she was tired.', ['told', 'said', 'spoke', 'talked']], ['Can you _ me a favour?', ['do', 'make', 'give', 'take']],
    ['I\'m looking _ to the holidays.', ['forward', 'ahead', 'on', 'for']], ['He _ a mistake in the test.', ['made', 'did', 'took', 'had']],
    ['She is good _ drawing.', ['at', 'in', 'on', 'with']], ['It depends _ the weather.', ['on', 'of', 'from', 'at']],
    ['We arrived _ the airport on time.', ['at', 'to', 'in', 'on']], ['Could you _ the light on?', ['turn', 'open', 'make', 'do']],
    ['He _ up smoking last year.', ['gave', 'put', 'took', 'set']], ['I _ my umbrella at home.', ['left', 'forgot', 'lost', 'missed']],
    ['The film was _ boring that I fell asleep.', ['so', 'such', 'too', 'very']], ['It was _ a nice day that we went for a walk.', ['such', 'so', 'very', 'too']],
    ['She _ like her mother.', ['looks', 'sees', 'watches', 'seems']], ['Please _ attention to the rules.', ['pay', 'give', 'take', 'put']],
    ['He _ part in the competition.', ['took', 'made', 'had', 'did']], ['I can\'t _ the difference between them.', ['tell', 'say', 'speak', 'talk']],
    ['They _ up in a small village.', ['grew', 'raised', 'rose', 'brought']], ['She _ her hand to ask a question.', ['raised', 'rose', 'grew', 'stood']],
    ['He is interested _ history.', ['in', 'on', 'at', 'about']], ['I\'m tired _ waiting.', ['of', 'from', 'with', 'at']],
    ['The train _ at 6 p.m.', ['leaves', 'lets', 'misses', 'lies']], ['She _ the exam successfully.', ['passed', 'past', 'went', 'gave']],
    ['He has a lot of _ to do.', ['work', 'job', 'works', 'labour']], ['What\'s the _ like today?', ['weather', 'climate', 'season', 'air']],
    ['I _ to play the piano when I was a child.', ['used', 'use', 'was used', 'would']], ['He hardly _ goes out.', ['ever', 'never', 'always', 'sometimes']],
    ['We _ a great time at the party.', ['had', 'made', 'did', 'took']], ['I _ agree with you.', ['completely', 'complete', 'full', 'whole']],
    ['Let\'s _ a break.', ['take', 'do', 'make', 'give']], ['The book _ of ten chapters.', ['consists', 'contains', 'includes', 'composes']],
    ['She _ the bus and was late.', ['missed', 'lost', 'failed', 'passed']], ['He _ his best to help us.', ['did', 'made', 'took', 'gave']],
    ['I\'m _ of spiders.', ['afraid', 'frightening', 'scare', 'fear']], ['It\'s _ to rain.', ['likely', 'probably', 'possible', 'maybe']],
    ['The match was _ off because of rain.', ['put', 'taken', 'turned', 'set']], ['I ran _ an old friend yesterday.', ['into', 'onto', 'over', 'up']],
    ['He _ me to come earlier.', ['told', 'said', 'spoke', 'suggested']], ['She _ in love with the city.', ['fell', 'went', 'came', 'got']],
    ['We must _ a decision.', ['make', 'do', 'give', 'put']], ['_ the rain, we went out.', ['Despite', 'Although', 'However', 'Because']],
    ['_ it was late, we continued working.', ['Although', 'Despite', 'In spite', 'Because of']], ['I prefer tea _ coffee.', ['to', 'than', 'from', 'of']],
    ['The children were _ by the clown.', ['amused', 'amusing', 'amuse', 'amusement']], ['He was _ with the present.', ['pleased', 'pleasant', 'pleasure', 'pleasing']],
    ['There isn\'t _ milk left.', ['much', 'many', 'few', 'a few']], ['Only _ people came to the meeting.', ['a few', 'a little', 'much', 'little']],
    ['I\'ve known him _ ten years.', ['for', 'since', 'during', 'from']], ['He has lived here _ 2015.', ['since', 'for', 'from', 'during']],
    ['He _ the room without saying a word.', ['left', 'went', 'got', 'moved']], ['Can you _ me the way to the station?', ['tell', 'say', 'speak', 'explain']],
    ['She _ a lot of money on clothes.', ['spends', 'pays', 'costs', 'buys']], ['This coat _ a lot.', ['costs', 'pays', 'spends', 'prices']],
    ['The teacher _ us a lot of homework.', ['gave', 'made', 'did', 'put']], ['Try not to _ noise.', ['make', 'do', 'give', 'have']],
    ['I\'m _ forward to hearing from you.', ['looking', 'seeing', 'watching', 'waiting']], ['She _ on the light.', ['switched', 'opened', 'made', 'did']],
    ['He _ out that the shop was closed.', ['found', 'looked', 'went', 'came']], ['They _ out of petrol.', ['ran', 'went', 'came', 'got']],
    ['We _ up early to catch the train.', ['got', 'stood', 'went', 'rose']], ['She takes _ her mother.', ['after', 'for', 'over', 'up']],
    ['The plane took _ on time.', ['off', 'up', 'away', 'out']], ['He always tells the _ .', ['truth', 'true', 'fact', 'right']],
    ['I don\'t _ if you open the window.', ['mind', 'matter', 'care for', 'object']], ['It doesn\'t _ what you think.', ['matter', 'mind', 'care', 'concern']],
    ['She _ at the station at noon.', ['arrived', 'reached', 'got', 'came to']], ['He _ the top of the mountain.', ['reached', 'arrived', 'got', 'came']],
    ['They went _ a walk.', ['for', 'on', 'to', 'at']], ['He is fond _ music.', ['of', 'in', 'on', 'at']],
    ['We are proud _ our team.', ['of', 'in', 'with', 'about']], ['Listen _ me carefully.', ['to', 'at', 'for', 'on']],
    ['She is married _ a doctor.', ['to', 'with', 'on', 'for']], ['Congratulations _ your success!', ['on', 'with', 'for', 'to']],
  ];

  // короткие тексты с заголовками
  const PARAS = [
    ['Learning from mistakes', 'Nobody likes to fail, but every failure teaches us something. Scientists often repeat an experiment hundreds of times before it works. Each unsuccessful attempt shows what should be changed, so in the end errors become steps to success.'],
    ['An unusual pet', 'Most people keep cats or dogs, but Mark shares his flat with a hedgehog. It sleeps all day and runs around at night. Mark says it is clean, quiet and much more interesting than a goldfish.'],
    ['The oldest way to travel', 'Long before cars and trains were invented, people simply walked. On foot they crossed deserts and mountains and discovered new lands. Today walking is still the cheapest and healthiest way to get from one place to another.'],
    ['Music as medicine', 'Doctors have noticed that patients who listen to their favourite songs feel less pain and recover faster. Calm melodies slow the heartbeat and help people relax, so some hospitals now play music in their wards.'],
    ['A language without words', 'A smile, a nod or a wave of the hand can say a lot. We use our faces and bodies to show feelings all the time, often without noticing it. Such signals are understood even when people speak different languages.'],
    ['Food from the sea', 'People living on the coast have always depended on fishing. Fish, crabs and seaweed are rich in vitamins and are the main part of the local diet. Many traditional dishes there have been cooked for centuries.'],
    ['Every drop counts', 'Clean water is becoming a rare resource. Turning off the tap while brushing your teeth and taking shorter showers can save thousands of litres a year. Small daily habits make a big difference for the planet.'],
    ['The first day at a new school', 'Anna did not know anyone in her class and felt nervous all morning. At lunch a girl invited her to sit at her table. By the end of the day Anna already had two friends and a lot to tell her parents.'],
    ['Paper or screen?', 'Some readers love the smell of paper and the weight of a real book. Others prefer an e-reader that holds a whole library in a pocket. The debate goes on, though both groups agree that reading matters most.'],
    ['All you need is a pair of trainers', 'You do not need expensive equipment or a special place to start running. Comfortable shoes are enough. People of any age can run in a park, along a river or simply around their block.'],
    ['The secret of long life', 'On one Japanese island many people live to be a hundred. They eat vegetables and fish, work in their gardens and meet friends every day. Researchers believe this simple lifestyle keeps them healthy for so long.'],
    ['Why we need sleep', 'While we are sleeping, the brain sorts out what we learned during the day and the body repairs itself. Teenagers who go to bed late find it harder to concentrate and remember things in class.'],
    ['A festival of lights', 'Every autumn the streets of the town are decorated with thousands of lanterns. Families walk through the glowing parks, and children carry small lamps they have made themselves. The celebration ends with fireworks over the river.'],
    ['A week without a phone', 'For seven days Sam left his smartphone in a drawer. At first he felt lost, but soon he started talking more to his family and reading before bed. He admits it was easier than he had expected.'],
    ['Robots at work', 'Machines already build cars, sort parcels and clean floors. In some restaurants they even deliver food to the tables. Engineers say robots will take over boring and dangerous jobs, leaving creative tasks to people.'],
    ['A garden on the roof', 'In big cities there is little space for parks, so people grow plants on top of buildings. Such gardens cool the houses in summer, give food to bees and offer residents a quiet place to rest.'],
    ['The history of a sweet treat', 'Chocolate was first a bitter drink made by ancient peoples of Central America. Sugar was added only when it came to Europe, and solid bars appeared much later, in the nineteenth century.'],
    ['Unpaid but happy', 'Every Saturday a group of students visits an animal shelter. They walk the dogs, clean the cages and look for new owners online. The volunteers get no money, but they say the work brings them joy.'],
    ['A dangerous job', 'Firefighters risk their lives every time the alarm rings. They enter burning buildings and often work in smoke and heat for hours. It takes courage and long training to do this.'],
    ['Forecasts of the past', 'Before satellites, farmers watched the sky, the wind and the behaviour of animals to guess if it would rain. Some of their old sayings are surprisingly accurate, and scientists can now explain why.'],
    ['The world\'s favourite game', 'Football is played on every continent, from school yards to huge stadiums. Its rules are simple, and billions of fans watch the World Cup final. No other competition gathers such an audience.'],
    ['Seeing the world cheaply', 'You can travel without spending a fortune. Book tickets in advance, stay in hostels and cook your own meals. Many museums have free days, and walking tours cost almost nothing.'],
    ['Memory tricks', 'To remember a long list, try turning it into a funny story or a picture in your mind. Repeating information the next day and a week later also helps to keep it for years.'],
    ['An invention by accident', 'A scientist once left a dish in his laboratory and went on holiday. When he came back, he noticed that mould had killed the bacteria in it. That lucky observation gave the world its first antibiotic.'],
    ['City or countryside?', 'Life in a big city offers jobs, theatres and shops, but it is noisy and crowded. In a village the air is fresh and neighbours know each other, yet there may be no cinema or hospital nearby.'],
    ['A classroom abroad', 'Spending a month in a country where the language is spoken can teach you more than a year of lessons. You have to order food, ask the way and make friends, so you start speaking without fear.'],
    ['Colours and feelings', 'Designers know that colours change our mood. Blue makes a room feel calm, while red gives energy and may even make us hungry. That is why many cafés choose warm shades for their walls.'],
    ['The price of fashion', 'Cheap clothes are often worn only a few times and then thrown away. Producing them takes huge amounts of energy and raw materials. Buying fewer but better things is kinder to nature and to your wallet.'],
    ['A museum under the sky', 'In this village you can walk into wooden houses built three hundred years ago. Guides in traditional costumes bake bread and show old crafts, so visitors feel as if they have travelled back in time.'],
    ['Homework: for and against', 'Some teachers believe extra tasks help pupils remember the lesson. Others argue that children need time for hobbies and rest. Many schools are now trying to set fewer tasks but make them more creative.'],
  ];

  // тексты с пропусками: текст, шесть верных фрагментов по порядку A–F, лишний фрагмент
  const GAPPED = [
    ['Coffee is one of the most popular drinks in the world, <b>A</b> _ . According to a legend, it was discovered by a shepherd <b>B</b> _ after eating red berries. Monks began to make a drink from the berries <b>C</b> _ during long prayers. Later the drink reached Arabia and Europe, <b>D</b> _ . Today coffee is grown in more than seventy countries, <b>E</b> _ . Scientists say that two or three cups a day are harmless, <b>F</b> _ .',
      ['but few people know where it comes from', 'who noticed that his goats became very lively', 'which helped them to stay awake', 'where the first coffee houses were opened', 'most of which lie near the equator', 'although too much of it may cause sleep problems'], 'that it was sold in every shop'],
    ['The Great Wall of China is the longest structure <b>A</b> _ . It was not built at one time: different rulers added new parts <b>B</b> _ . The wall was meant to protect the country from enemies <b>C</b> _ . Millions of workers took part in the construction, <b>D</b> _ . Today the wall attracts tourists <b>E</b> _ . Some parts have been restored, <b>F</b> _ .',
      ['that has ever been made by people', 'over many centuries', 'who came from the north', 'many of whom died of cold and hunger', 'from all over the world', 'while others are slowly falling apart'], 'which was painted red'],
    ['Penguins are birds <b>A</b> _ . Instead, they are excellent swimmers <b>B</b> _ . Most species live in the Southern Hemisphere, <b>C</b> _ . Emperor penguins spend the winter on the ice, <b>D</b> _ . The father keeps the egg on his feet <b>E</b> _ . When the chick appears, both parents take turns <b>F</b> _ .',
      ['that cannot fly', 'and can dive to great depths', 'though not all of them like cold weather', 'where the temperature may fall to minus sixty degrees', 'while the mother goes to the sea for food', 'to bring it fish from the ocean'], 'which build nests in trees'],
  ];

  // большие тексты: вопросы с выбором (первым стоит верный вариант) и утверждения True (1) / False (2) / Not stated (3)
  const TEXTS = [
    { title: 'The Lighthouse Keeper\'s Daughter',
      text: ['Emily grew up on a small island where her father looked after the lighthouse. There was no school there, so every Monday a boat took her to the mainland, and she returned only on Friday evening. During the week she stayed with her aunt, who owned a bakery. Emily missed the sea terribly, but she loved helping in the shop before lessons, and the smell of fresh bread made mornings easier.',
        'One stormy November night her father fell ill. The lamp had to be turned by hand because the old engine had broken, and there was nobody else to do it. Emily, who was fourteen and had come home for the weekend, climbed the hundred and twenty steps and kept the light moving until dawn. A fishing boat that had lost its way reached the harbour safely thanks to her.',
        'The local newspaper wrote about the girl, and the town council gave her a medal. Emily was embarrassed by the attention. "I only did what Dad does every night," she told the reporter. Years later she became an engineer and designed automatic lamps for lighthouses, so that no child would ever have to stay awake all night again.'],
      mc: [['Why did Emily spend weekdays on the mainland?', ['There was no school on the island.', 'Her aunt needed help in the bakery.', 'Her father worked there.', 'She did not like the sea.']],
        ['What made Emily\'s mornings easier?', ['The smell of fresh bread.', 'Letters from her father.', 'The view of the sea.', 'Meeting her classmates.']],
        ['Why did the lamp have to be turned by hand?', ['The engine was out of order.', 'There was no electricity on the island.', 'Her father wanted to teach her.', 'The storm had damaged the tower.']],
        ['How long did Emily keep the light working?', ['Until morning.', 'For an hour.', 'Until her father felt better.', 'Until the storm ended.']],
        ['What was the result of Emily\'s actions?', ['A boat got to the harbour safely.', 'Her father recovered quickly.', 'The engine was repaired.', 'A new keeper was sent to the island.']],
        ['How did Emily feel about the attention she got?', ['Uncomfortable.', 'Proud.', 'Angry.', 'Indifferent.']],
        ['Why did Emily design automatic lamps?', ['So that children would not have to do such work.', 'To earn a lot of money.', 'To become famous again.', 'Because her father asked her to.']]],
      tf: [['Emily came home from school every evening.', 2], ['Emily\'s aunt had a bakery.', 1], ['Emily\'s mother also worked at the lighthouse.', 3], ['There were one hundred and twenty steps in the lighthouse.', 1], ['The fishing boat belonged to Emily\'s uncle.', 3], ['Emily enjoyed being written about in the newspaper.', 2], ['Emily became an engineer.', 1]] },
    { title: 'The Saturday Club',
      text: ['When the only library in the small town of Brookfield was going to be closed, a sixteen-year-old student named Daniel decided to act. The council explained that too few people borrowed books and the building was expensive to heat. Daniel thought the real problem was different: most residents simply did not know what the library offered.',
        'He started a blog where he reviewed one book from the library every week and invited neighbours to discuss it on Saturdays. At first only three people came, including his grandmother. Daniel did not give up. He asked a local café to provide free tea for the meetings and persuaded the school music band to play before each discussion.',
        'Within six months the Saturday club had more than eighty members, and the number of borrowed books doubled. The council changed its mind and even found money for new computers. Daniel says the project taught him that complaining is useless unless you offer a solution. He now plans to study management, although as a child he dreamed of becoming a pilot.'],
      mc: [['Why was the library going to be closed?', ['Few people used it and it was costly.', 'The building was too old.', 'The librarian had retired.', 'A new library had been built.']],
        ['What did Daniel think the main problem was?', ['People were unaware of what the library had.', 'People did not like reading.', 'The books were out of date.', 'The library was too far away.']],
        ['What did Daniel do every week?', ['Wrote about a library book.', 'Bought a new book.', 'Visited the council.', 'Cleaned the library.']],
        ['How many people came to the first meeting?', ['Three.', 'None.', 'Eighty.', 'Sixteen.']],
        ['How did the café help?', ['It offered free tea.', 'It gave money.', 'It advertised the club.', 'It gave a room for the meetings.']],
        ['What happened within six months?', ['Twice as many books were borrowed.', 'The library was closed.', 'Daniel left school.', 'The council sold the building.']],
        ['What lesson did Daniel learn?', ['Criticism should come with a solution.', 'Reading is boring.', 'Councils never listen.', 'Blogs are a waste of time.']]],
      tf: [['Daniel was sixteen when he started the project.', 1], ['The council said the library was expensive to heat.', 1], ['Daniel\'s grandmother worked in the library.', 3], ['The school band played after each discussion.', 2], ['The club had over eighty members in half a year.', 1], ['The council bought new books for the library.', 3], ['Daniel has always wanted to study management.', 2]] },
    { title: 'Bees in the City',
      text: ['Ten years ago Clara Jensen, a maths teacher from Copenhagen, put two beehives on the roof of her school. Her colleagues were worried that the insects would sting the pupils, and some parents even wrote angry letters. Clara invited them to a lesson where she explained that bees attack only when they are in danger and that the hives would stand far from the playground.',
        'The experiment was a success. City bees turned out to produce more honey than their country relatives, because parks and balconies offer flowers from early spring to late autumn, and no chemicals are used there. The pupils learned to look after the hives, weighed the honey and calculated profits in their maths classes.',
        'Today the school sells about two hundred jars a year, and the money is spent on trips for students. Clara has written a guide for other teachers, and more than thirty schools in the country have followed her example. She admits that she has been stung many times, but says it is a small price to pay.'],
      mc: [['What was Clara\'s job?', ['A maths teacher.', 'A beekeeper.', 'A biology teacher.', 'A school head.']],
        ['How did people react to her idea at first?', ['They were afraid for the children.', 'They were enthusiastic.', 'They did not notice it.', 'They offered help.']],
        ['What did Clara explain at the lesson?', ['Bees sting only when threatened.', 'Bees never sting.', 'Honey is healthy.', 'The hives would soon be removed.']],
        ['Why do city bees make more honey?', ['Flowers bloom for a long time and are free of chemicals.', 'They are a special kind of bee.', 'They are fed with sugar.', 'The weather in the city is warmer.']],
        ['How was beekeeping used in maths classes?', ['Pupils worked out profits.', 'Pupils counted bees.', 'Pupils drew hives.', 'Pupils measured the roof.']],
        ['What is the honey money used for?', ['Student trips.', 'New hives.', 'Teachers\' salaries.', 'School repairs.']],
        ['What does Clara think about being stung?', ['It is worth it.', 'It is dangerous.', 'It never happens.', 'It made her stop.']]],
      tf: [['Clara started with two beehives.', 1], ['All parents supported the idea from the very beginning.', 2], ['The hives were placed next to the playground.', 2], ['Clara\'s school is the biggest in Copenhagen.', 3], ['The school sells about two hundred jars of honey a year.', 1], ['Clara has written a guide for teachers.', 1], ['Clara\'s own children study at the school.', 3]] },
    { title: 'The Night Train',
      text: ['Last summer my cousin Oliver and I travelled across the country by night train for the first time. We had chosen the train instead of the plane because it was cheaper and, as Oliver said, kinder to the environment. I was not so sure: fourteen hours in a small compartment sounded like a punishment.',
        'I was wrong. Our neighbours turned out to be a retired geography teacher and her grandson. She knew a story about every river and town we passed, and by midnight the four of us were playing cards and sharing sandwiches. I slept surprisingly well, although Oliver complained that the upper bed was too short for him.',
        'In the morning I woke up early and watched the sun rise over the mountains while everyone else was asleep. That hour by the window was the best part of the whole holiday. On the way back we could have flown, since my parents offered to pay for the tickets, but we took the train again. Now I am saving money for a railway trip around Europe.'],
      mc: [['Why did the boys choose the train?', ['It was less expensive and greener.', 'It was faster.', 'Plane tickets were sold out.', 'Oliver was afraid of flying.']],
        ['How did the narrator feel before the trip?', ['Doubtful.', 'Excited.', 'Calm.', 'Proud.']],
        ['Who shared the compartment with them?', ['A teacher and her grandson.', 'Two students.', 'Oliver\'s parents.', 'Nobody.']],
        ['What did they do in the evening?', ['Played cards.', 'Watched films.', 'Read books.', 'Argued.']],
        ['What was Oliver unhappy about?', ['The length of his bed.', 'The noise.', 'The food.', 'The neighbours.']],
        ['What did the narrator enjoy most?', ['Watching the sunrise.', 'The card game.', 'The teacher\'s stories.', 'The sandwiches.']],
        ['How did they travel back?', ['By train.', 'By plane.', 'By car.', 'By bus.']]],
      tf: [['It was the narrator\'s first trip by night train.', 1], ['The journey lasted fourteen hours.', 1], ['The geography teacher was still working at school.', 2], ['Oliver is older than the narrator.', 3], ['The narrator slept badly on the train.', 2], ['The narrator\'s parents offered to buy plane tickets.', 1], ['The train arrived an hour late.', 3]] },
  ];

  const rng = seed => () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const shuffle = (r, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gap = s => s.replace(/_/g, GAP);
  const order = { g: shuffle(rng(11), GRAMMAR), w: shuffle(rng(22), WORDS), l: shuffle(rng(33), LEXIS), p: shuffle(rng(44), PARAS) };
  const take = (list, start, k) => Array.from({ length: k }, (_, i) => list[(start + i) % list.length]);

  const FORM = 'Преобразуйте слово, напечатанное заглавными буквами в скобках, так, чтобы оно грамматически соответствовало содержанию предложения. Запишите получившуюся форму.';
  const BUILD = 'Образуйте от слова, напечатанного заглавными буквами в скобках, однокоренное слово так, чтобы оно грамматически и лексически соответствовало содержанию предложения. Запишите получившееся слово.';
  const open = (q, [s, word, a]) => ({ q, s: `${gap(s)} <b>(${word})</b>`, a });
  const pickOne = (r, question, options) => { const o = shuffle(r, options); return { q: question, o, a: String(o.indexOf(options[0]) + 1) }; };
  const article = t => `<p><b>${t.title}</b></p>` + t.text.map(p => `<p>${p}</p>`).join('');

  function headings(r, start, k, extra) {
    const texts = take(order.p, start, k), spare = take(order.p, start + k, extra);
    const heads = shuffle(r, [...texts, ...spare].map(x => x[0]));
    return { l: texts.map(x => x[1]), o: heads, a: texts.map(x => heads.indexOf(x[0]) + 1).join(''), L: 'ABCDEFG' };
  }

  window.EBANK = [];
  window.OEBANK = [];
  for (let id = 1; id <= 100; id++) {
    // ---------- ЕГЭ ----------
    let r = rng(id * 6151 + 3);
    let t = {};
    t[10] = { q: 'Установите соответствие между текстами A–G и заголовками 1–8. Запишите цифры в порядке букв. Используйте каждую цифру только один раз. В задании один заголовок лишний.', m: 3, ...headings(r, id * 7, 7, 1) };
    const [gtext, parts, spare] = GAPPED[id % GAPPED.length];
    const mixed = shuffle(r, [...parts, spare]);
    t[11] = { q: 'Прочитайте текст и заполните пропуски A–F частями предложений, обозначенными цифрами 1–7. Одна из частей лишняя. Запишите цифры в порядке букв.', s: gap(gtext), o: mixed, a: parts.map(p => mixed.indexOf(p) + 1).join(''), m: 2 };
    const T = TEXTS[id % TEXTS.length];
    T.mc.forEach(([question, options], i) => { t[12 + i] = pickOne(r, question + ' Запишите номер выбранного ответа.', options); });
    take(order.g, id * 6, 6).forEach((item, i) => { t[19 + i] = open(FORM, item); });
    take(order.w, id * 5, 5).forEach((item, i) => { t[25 + i] = open(BUILD, item); });
    take(order.l, id * 7, 7).forEach(([s, options], i) => { t[30 + i] = { ...pickOne(r, 'Выберите слово, которым нужно заполнить пропуск. Запишите номер выбранного ответа.', options), s: gap(s) }; });
    window.EBANK.push({ id, plain: 1, t, ctx: [{ from: 12, to: 18, html: '<p class="eyebrow">Прочитайте текст и выполните задания 12–18.</p>' + article(T) }] });

    // ---------- ОГЭ ----------
    r = rng(id * 9973 + 5);
    t = {};
    t[12] = { q: 'Установите соответствие между текстами A–F и заголовками 1–7. Запишите цифры в порядке букв. Используйте каждую цифру только один раз. В задании один заголовок лишний.', m: 6, pp: 1, ...headings(r, id * 6 + 11, 6, 1) };
    const O = TEXTS[(id + 2) % TEXTS.length];
    O.tf.forEach(([statement, answer], i) => {
      t[13 + i] = { q: 'Определите, соответствует ли утверждение содержанию текста (1 — True), не соответствует (2 — False) или в тексте об этом не сказано (3 — Not stated). Запишите номер выбранного ответа.', s: statement, o: ['True', 'False', 'Not stated'], a: String(answer) };
    });
    take(order.g, id * 9 + 40, 9).forEach((item, i) => { t[20 + i] = open(FORM, item); });
    take(order.w, id * 6 + 30, 6).forEach((item, i) => { t[29 + i] = open(BUILD, item); });
    window.OEBANK.push({ id, plain: 1, t, ctx: [{ from: 13, to: 19, html: '<p class="eyebrow">Прочитайте текст и выполните задания 13–19.</p>' + article(O) }] });
  }
})();
