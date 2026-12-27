// Cities with at least one completed hardware delivery: [longitude, latitude, name].
// City centre only. No customer data and no order counts. Places under 10,000 people are left out for privacy.
export const HARDWARE_CITIES = [
  // United Arab Emirates
  [55.31,25.08,"Dubai, United Arab Emirates"], [55.41,25.34,"Sharjah, United Arab Emirates"],
  // Argentina
  [-58.38,-34.61,"Buenos Aires, Argentina"], [-58.96,-34.16,"Campana, Argentina"], [-65.3,-24.19,"San Salvador de Jujuy, Argentina"],
  // Austria
  [15.45,47.07,"Graz, Austria"], [13.04,47.8,"Salzburg, Austria"], [16.37,48.21,"Vienna, Austria"],
  // Australia
  [153.03,-27.47,"Brisbane, Australia"], [144.96,-37.81,"Melbourne, Australia"], [145.16,-37.88,"Glen Waverley, Australia"], [151.21,-33.87,"Sydney, Australia"], [153.43,-28,"Gold Coast, Australia"], [115.86,-31.95,"Perth, Australia"], [138.6,-34.93,"Adelaide, Australia"],
  // Belgium
  [3.72,51.05,"Ghent, Belgium"], [4.4,51.22,"Antwerp, Belgium"],
  // Bulgaria
  [23.32,42.7,"Sofia, Bulgaria"],
  // Brazil
  [-47.93,-15.78,"Brasília, Brazil"], [-45.45,-22.43,"Itajubá, Brazil"],
  // Canada
  [-73.47,45.45,"Brossard, Canada"], [-79.84,43.39,"Burlington, Canada"], [-79.66,43.58,"Mississauga, Canada"], [-73.59,45.51,"Montréal, Canada"], [-79.42,43.7,"Toronto, Canada"], [-80.95,43.37,"Stratford, Canada"], [-122.83,49.11,"Surrey, Canada"], [-123.12,49.25,"Vancouver, Canada"], [-83.02,42.3,"Windsor, Canada"],
  // Switzerland
  [8.55,47.37,"Zürich, Switzerland"], [7.15,46.8,"Fribourg, Switzerland"], [8.6,47.26,"Horgen, Switzerland"], [6.59,46.54,"Renens, Switzerland"],
  // Chile
  [-70.65,-33.46,"Santiago, Chile"], [-72.94,-41.47,"Puerto Montt, Chile"],
  // China
  [113.75,23.02,"Dongguan, China"], [121.46,31.22,"Shanghai, China"], [114.07,22.55,"Shenzhen, China"], [103.84,36.06,"Lanzhou, China"], [107.97,21.54,"Dongxing, China"],
  // Colombia
  [-74.08,4.61,"Bogotá, Colombia"], [-75.56,6.25,"Medellín, Colombia"],
  // Czechia
  [14.13,50.53,"Litoměřice, Czechia"], [14.42,50.09,"Prague, Czechia"],
  // Germany
  [13.74,51.05,"Dresden, Germany"], [10.9,48.37,"Augsburg, Germany"], [13.41,52.52,"Berlin, Germany"], [14.33,51.76,"Cottbus, Germany"], [14.06,52.36,"Fürstenwalde, Germany"], [9.59,52.41,"Garbsen, Germany"], [11.65,48.25,"Garching bei München, Germany"], [9.93,51.53,"Göttingen, Germany"], [11.98,51.48,"Halle, Germany"], [11.58,48.14,"Munich, Germany"], [9.99,53.55,"Hamburg, Germany"], [8.45,49.48,"Ludwigshafen, Germany"], [11.63,52.13,"Magdeburg, Germany"], [7.01,51.46,"Essen, Germany"], [9.18,48.78,"Stuttgart, Germany"], [7.63,51.96,"Münster, Germany"], [12.16,49.68,"Weiden, Germany"],
  // Denmark
  [10.21,56.16,"Aarhus, Denmark"], [12.57,55.68,"Copenhagen, Denmark"],
  // Dominican Republic
  [-70.53,19.22,"La Vega, Dominican Republic"],
  // Ecuador
  [-78.52,-0.23,"Quito, Ecuador"],
  // Estonia
  [24.75,59.44,"Tallinn, Estonia"],
  // Egypt
  [31.25,30.06,"Cairo, Egypt"],
  // Spain
  [2.16,41.39,"Barcelona, Spain"], [-1.13,37.99,"Murcia, Spain"], [-6.97,38.88,"Badajoz, Spain"], [-4.72,41.66,"Valladolid, Spain"], [-1.69,42.79,"Zizur Mayor, Spain"],
  // France
  [2.25,48.72,"Palaiseau, France"], [5.82,43.09,"Six-Fours-les-Plages, France"], [5.38,43.3,"Marseille, France"], [2.35,48.85,"Paris, France"], [-1.55,47.22,"Nantes, France"], [2.4,48.76,"Thiais, France"],
  // United Kingdom
  [-0.13,51.51,"London, United Kingdom"], [-3.2,55.95,"Edinburgh, United Kingdom"], [-4.14,50.37,"Plymouth, United Kingdom"], [0.12,52.2,"Cambridge, United Kingdom"], [-5.93,54.6,"Belfast, United Kingdom"], [-1.58,54.78,"Durham, United Kingdom"], [-2.98,53.41,"Liverpool, United Kingdom"], [-0.54,53.23,"Lincoln, United Kingdom"], [-0.02,52.05,"Royston, United Kingdom"], [-1.4,50.9,"Southampton, United Kingdom"],
  // Greece
  [23.73,37.98,"Athens, Greece"], [24.41,40.94,"Kavala, Greece"], [22.94,39.36,"Volos, Greece"],
  // Hong Kong
  [114.17,22.28,"Hong Kong"],
  // Croatia
  [15.23,44.12,"Zadar, Croatia"],
  // Hungary
  [19.04,47.5,"Budapest, Hungary"], [19.1,47.35,"Dunaharaszti, Hungary"], [20.15,46.25,"Szeged, Hungary"], [18.41,47.19,"Székesfehérvár, Hungary"],
  // Indonesia
  [106.72,-6.29,"South Tangerang, Indonesia"], [110.36,-7.8,"Yogyakarta, Indonesia"],
  // Israel
  [34.81,32.08,"Ramat Gan, Israel"], [34.78,32.08,"Tel Aviv, Israel"],
  // India
  [79.98,12.69,"Chengalpattu, India"], [80.28,13.09,"Chennai, India"], [72.68,23.22,"Gandhinagar, India"], [78.46,17.38,"Hyderabad, India"], [76.72,30.68,"Mohali, India"], [75.6,28.37,"Pilani, India"],
  // Italy
  [9.64,45.5,"Caravaggio, Italy"], [17.72,40.55,"Latiano, Italy"], [12.62,42.05,"Monterotondo, Italy"], [11.12,46.07,"Trento, Italy"],
  // Japan
  [139.69,35.69,"Tokyo, Japan"], [133.93,34.65,"Okayama, Japan"], [139.98,35.69,"Funabashi, Japan"], [132.45,34.4,"Hiroshima, Japan"], [138.42,35.78,"Hokuto, Japan"], [139.5,35.7,"Koganei, Japan"], [139.66,35.91,"Saitama, Japan"], [140.1,36.2,"Tsukuba, Japan"], [127.72,26.25,"Urasoe, Japan"], [140.74,41.78,"Hakodate, Japan"],
  // South Korea
  [128.59,35.87,"Daegu, South Korea"], [127.18,37.24,"Yongin, South Korea"], [126.98,37.57,"Seoul, South Korea"], [126.86,37.48,"Gwangmyeong, South Korea"], [126.97,37.34,"Uiwang, South Korea"],
  // Luxembourg
  [5.98,49.5,"Esch-sur-Alzette, Luxembourg"],
  // Latvia
  [24.11,56.95,"Riga, Latvia"],
  // Mexico
  [-99.26,19.56,"Atizapán de Zaragoza, Mexico"], [-99.13,19.43,"Mexico City, Mexico"],
  // Netherlands
  [5.98,50.88,"Heerlen, Netherlands"], [4.49,52.16,"Leiden, Netherlands"],
  // Norway
  [10.75,59.91,"Oslo, Norway"], [9.66,59.14,"Porsgrunn, Norway"],
  // New Zealand
  [174.32,-35.73,"Whangarei, New Zealand"],
  // Philippines
  [120.28,14.83,"Olongapo, Philippines"],
  // Poland
  [18.68,50.3,"Gliwice, Poland"], [16.93,52.41,"Poznań, Poland"], [21.01,52.23,"Warsaw, Poland"],
  // Portugal
  [-8.41,39.6,"Tomar, Portugal"],
  // Romania
  [25.61,45.65,"Braşov, Romania"], [26.11,44.43,"Bucharest, Romania"], [23.6,46.77,"Cluj-Napoca, Romania"], [26.07,44.55,"Otopeni, Romania"], [25.71,45.62,"Săcele, Romania"],
  // Sweden
  [11.97,57.71,"Gothenburg, Sweden"],
  // Singapore
  [103.85,1.29,"Singapore"],
  // Slovenia
  [14.51,46.05,"Ljubljana, Slovenia"],
  // Türkiye
  [32.85,39.92,"Ankara, Türkiye"], [41.48,38.73,"Muş, Türkiye"],
  // Taiwan
  [121.46,25.01,"New Taipei, Taiwan"],
  // Ukraine
  [30.52,50.45,"Kyiv, Ukraine"],
  // Vietnam
  [106.63,10.82,"Ho Chi Minh City, Vietnam"], [106.68,20.86,"Haiphong, Vietnam"],
  // United States
  [-118.24,34.05,"Los Angeles, United States"], [-122.33,47.61,"Seattle, United States"], [-81.38,28.54,"Orlando, United States"], [-117.29,33.04,"Encinitas, United States"], [-88.07,41.88,"Glen Ellyn, United States"], [-74.15,40.95,"Hawthorne, United States"], [-106.65,35.08,"Albuquerque, United States"], [-83.74,42.28,"Ann Arbor, United States"], [-77.05,38.8,"Alexandria, United States"], [-84.29,34.08,"Alpharetta, United States"], [-78.85,35.73,"Apex, United States"], [-83.38,33.96,"Athens, United States"], [-97.74,30.27,"Austin, United States"], [-117.91,34.13,"Azusa, United States"], [-94.21,36.37,"Bentonville, United States"], [-122.27,37.87,"Berkeley, United States"], [-71.12,42.33,"Brookline, United States"], [-76.61,39.29,"Baltimore, United States"], [-122.8,45.49,"Beaverton, United States"], [-86.53,39.17,"Bloomington, United States"], [-80.08,26.36,"Boca Raton, United States"], [-77.27,38.79,"Burke, United States"], [-71.11,42.38,"Cambridge, United States"], [-86.12,39.98,"Carmel, United States"], [-104.88,39.58,"Centennial, United States"], [-111.84,33.31,"Chandler, United States"], [-117.58,47.49,"Cheney, United States"], [-84.51,39.13,"Cincinnati, United States"], [-76.94,38.98,"College Park, United States"], [-122.03,37.98,"Concord, United States"], [-84.02,33.67,"Conyers, United States"], [-117.18,32.69,"Coronado, United States"], [-122.03,37.32,"Cupertino, United States"], [-96.81,32.78,"Dallas, United States"], [-87.9,30.6,"Daphne, United States"], [-121.74,38.54,"Davis, United States"], [-97.13,33.21,"Denton, United States"], [-104.98,39.74,"Denver, United States"], [-122.27,37.56,"Foster City, United States"], [-121.99,37.55,"Fremont, United States"], [-96.82,33.15,"Frisco, United States"], [-88.31,41.89,"Geneva, United States"], [-111.79,33.35,"Gilbert, United States"], [-93.35,45.01,"Golden Valley, United States"], [-85.67,42.96,"Grand Rapids, United States"], [-117.97,33.99,"Hacienda Heights, United States"], [-74.03,40.74,"Hoboken, United States"], [-95.36,29.76,"Houston, United States"], [-117.82,33.67,"Irvine, United States"], [-86.16,39.77,"Indianapolis, United States"], [-76.5,42.44,"Ithaca, United States"], [-74.08,40.73,"Jersey City, United States"], [-80.16,25.69,"Key Biscayne, United States"], [-122.21,47.68,"Kirkland, United States"], [-83.92,35.96,"Knoxville, United States"], [-117.16,32.72,"San Diego, United States"], [-105.09,39.99,"Lafayette, United States"], [-122.67,45.42,"Lake Oswego, United States"], [-94.62,38.97,"Leawood, United States"], [-81.24,33.98,"Lexington, United States"], [-96.67,40.8,"Lincoln, United States"], [-74.01,40.71,"New York, United States"], [-90.43,38.71,"Maryland Heights, United States"], [-93.26,44.98,"Minneapolis, United States"], [-77.48,38.75,"Manassas, United States"], [-93.14,44.88,"Mendota Heights, United States"], [-84.29,39.64,"Miamisburg, United States"], [-74.12,40.39,"Middletown, United States"], [-84.25,43.62,"Midland, United States"], [-74.89,39.93,"Mount Laurel, United States"], [-122.33,48.42,"Mount Vernon, United States"], [-122.08,37.39,"Mountain View, United States"], [-122.9,47.04,"Olympia, United States"], [-122.14,37.44,"Palo Alto, United States"], [-95.29,29.56,"Pearland, United States"], [-80,40.44,"Pittsburgh, United States"], [-96.7,33.02,"Plano, United States"], [-70.67,41.96,"Plymouth, United States"], [-73.7,40.83,"Port Washington, United States"], [-122.68,45.52,"Portland, United States"], [-118.07,34.08,"Rosemead, United States"], [-121.96,37.35,"Santa Clara, United States"], [-122.04,37.37,"Sunnyvale, United States"], [-123.04,44.94,"Salem, United States"], [-111.89,40.76,"Salt Lake City, United States"], [-98.49,29.42,"San Antonio, United States"], [-122.42,37.77,"San Francisco, United States"], [-121.89,37.34,"San Jose, United States"], [-117.87,33.75,"Santa Ana, United States"], [-82.53,27.34,"Sarasota, United States"], [-122.02,37.26,"Saratoga, United States"], [-118.78,34.27,"Simi Valley, United States"], [-84.07,34.05,"Suwanee, United States"], [-88.21,40.11,"Urbana, United States"], [-122.06,37.91,"Walnut Creek, United States"], [-83.63,32.62,"Warner Robins, United States"], [-73.76,41.03,"White Plains, United States"], [-80.65,41.1,"Youngstown, United States"], [-80.27,26.27,"Coral Springs, United States"], [-83.05,42.33,"Detroit, United States"],
];
