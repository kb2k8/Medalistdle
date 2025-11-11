PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE IF NOT EXISTS "my_table" (
"Character" TEXT,
  "Current club" TEXT,
  "Current skating role" TEXT,
  "Highest known jump" TEXT,
  "Highest known score" REAL,
  "Gender" TEXT,
  "First appearance" TEXT,
  "Birthday" TEXT,
  "Highest known jump combo" TEXT,
  "Age relative to Inori" REAL
);
INSERT INTO my_table VALUES('Inori Yuitsuka','Lux Higashiyama FSC','Skater','Quadruple Salchow',109.8799999999999955,'Female','Score 1','16/4','4S+2T',0.0);
INSERT INTO my_table VALUES('Tsukasa Akeuraji','Lux Higashiyama FSC','Coach','Double Lutz',NULL,'Male','Score 1','4/9',NULL,15.0);
INSERT INTO my_table VALUES('Hikaru Kamisaki','Starfox FSC','Skater','Quadruple Lutz',156.5399999999999921,'Female','Score 2','31/1','4T+3T+2T',0.0);
INSERT INTO my_table VALUES('Rioh Sonidori','Meikoh Wind FSC','Skater','Triple Toe Loop',91.84999999999999431,'Male','Score 2','20/11','3T+2T',-1.0);
INSERT INTO my_table VALUES('Ryoka Miketa','Gravity Sakura-Dori FSC','Skater','Triple Salchow',11.16999999999999993,'Female','Score 3','10/8','3S+2T',-3.0);
INSERT INTO my_table VALUES('Sota Inukai','Lux Higashiyama FSC','Skater',NULL,NULL,'Male','Score 3','25/6',NULL,-1.0);
INSERT INTO my_table VALUES('Yuki Uyama','Lux Higashiyama FSC','Skater','Double Axel',NULL,'Female','Score 3','23/5',NULL,2.0);
INSERT INTO my_table VALUES('Suzu Kamoto','Rengecha FSC','Skater','Triple Axel',110.5499999999999972,'Female','Score 7','3/3','3F+3T+2T',-1.0);
INSERT INTO my_table VALUES('Ema Yamato','Rengecha FSC','Skater','Triple Lutz',80.01000000000000511,'Female','Score 7','24/6','2F+2T',-1.0);
INSERT INTO my_table VALUES('Seira Shishido',NULL,'Skater','Double Loop',23.37000000000000099,'Female','Score 7','7/5','1Lz+2T',0.0);
INSERT INTO my_table VALUES('Miihi Kurosawa','Okayama Tina FSC','Skater','Double Toe Loop',74.31999999999999317,'Female','Score 7','10/6','2T+1T',0.0);
INSERT INTO my_table VALUES('Ritsuki Koguma','Okayama Tina FSC','Skater','Double Loop',23.28000000000000113,'Female','Score 7','2/4','2T+1A',-1.0);
INSERT INTO my_table VALUES('Kanna Kitora','Fukuoka Park FSC','Skater','Double Toe Loop',23.03000000000000113,'Female','Score 7','23/1','1Lz+2T',-4.0);
INSERT INTO my_table VALUES('Yuna Yagi','Meikoh Wind FSC','Skater','Triple Lutz',105.4300000000000069,'Female','Score 16','26/6','3Lz+3Lo',0.0);
INSERT INTO my_table VALUES('Manaka Roba','Aisei Ride FSC','Skater','Triple Lutz',72.62000000000000454,'Female','Score 16','3/2','3T+2T+2Lo',0.0);
INSERT INTO my_table VALUES('Momoga Takeda','Aisei Ride FSC','Skater',NULL,68.37000000000000454,'Female','Score 16','30/9',NULL,1.0);
INSERT INTO my_table VALUES('Sakina Anaguma','Takt Toyohashi FSC','Skater','Triple Lutz',69.98000000000000397,'Female','Score 16','10/4','3T+2T+2Lo',-1.0);
INSERT INTO my_table VALUES('Main Kobuta','Meijo Crown FSC','Skater','Triple Lutz',81.01999999999999603,'Female','Score 16','3/3',NULL,0.0);
INSERT INTO my_table VALUES('Sana Niwatori','Meijo Crown FSC','Skater','Triple Salchow',63.25999999999999802,'Female','Score 16','1/9','3S+2Lo',0.0);
INSERT INTO my_table VALUES('Hina Niwatori','Meijo Crown FSC','Skater',NULL,50.11999999999999745,'Female','Score 16','1/9',NULL,0.0);
INSERT INTO my_table VALUES('Kurumi Risu','Nagakute Flower FSC','Skater','Triple Salchow',62.42999999999999972,'Female','Score 16','20/7','2A+2T+2Lo',0.0);
INSERT INTO my_table VALUES('Yotsuha Ushikawa','Meikoh Wind FSC','Skater','Triple Toe Loop',53.77000000000000312,'Female','Score 16','8/5','3T+2T',0.0);
INSERT INTO my_table VALUES('Rinna Sarukawa','Meikoh Wind FSC','Skater','Triple Lutz',80.06999999999999317,'Female','Score 16','14/9','3Lz+2T',1.0);
INSERT INTO my_table VALUES('Setsuna Ashikaga','Meijo Crown FSC','Skater','Triple Flip',67.40000000000000569,'Female','Score 16','14/12','3S+2T+2Lo',0.0);
INSERT INTO my_table VALUES('Honami Kanie','Ice Tsuruga FSC','Skater',NULL,64.0,'Female','Score 16','21/6',NULL,-1.0);
INSERT INTO my_table VALUES('Waka Umitsuki','Atami SC','Skater',NULL,49.85999999999999944,'Female','Score 16','3/5',NULL,-1.0);
INSERT INTO my_table VALUES('Noto Tonakai','Kanazawa 21 FSC','Skater',NULL,69.01999999999999603,'Female','Score 16','9/11',NULL,1.0);
INSERT INTO my_table VALUES('Iruka Okazaki','Aisei Ride FSC','Skater','Triple Lutz',73.8299999999999983,'Female','Score 16','24/8','3F+3T',4.0);
INSERT INTO my_table VALUES('Miku Ahiru',NULL,NULL,'Triple Lutz',91.09999999999999431,'Female','Score 26',NULL,'3F+3T+2Lo',NULL);
INSERT INTO my_table VALUES('Ako Koara','Starfox FSC','Skater','Triple Axel',110.4000000000000056,'Female','Score 27',NULL,NULL,0.0);
INSERT INTO my_table VALUES('Kiyoka Kosuzume','Yamabiko FSC','Skater','Triple Lutz',102.4399999999999978,'Female','Score 27','8/5','3Lz+3T',-1.0);
INSERT INTO my_table VALUES('Ran Ogumo','Fukuoka Park FSC','Skater','Triple Lutz',102.0300000000000011,'Female','Score 27','10/8','3Lz+3T+2Lo',1.0);
INSERT INTO my_table VALUES('Dahlia Karasuba','Okayama Tina FSC','Skater',NULL,124.3700000000000045,'Female','Score 33',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Suzaku Hiyodori','Starfox FSC','Skater',NULL,NULL,'Male','Score 38',NULL,NULL,1.0);
INSERT INTO my_table VALUES('Jun Yodaka',NULL,NULL,'Quadruple Lutz',NULL,'Male','Score 2','30/12','3Lo+3T',24.0);
INSERT INTO my_table VALUES('Hitomi Takamine','Lux Higashiyama FSC','Coach',NULL,NULL,'Female','Score 1','6/2',NULL,17.0);
INSERT INTO my_table VALUES('Mario Nachi','Gravity Sakura-Dori FSC','Coach','Quadruple Salchow',NULL,'Female','Score 3','8/6',NULL,20.0);
INSERT INTO my_table VALUES('Shinichiro Sonidori','Meikoh Wind FSC','Coach',NULL,NULL,'Male','Score 6','4/5',NULL,24.0);
INSERT INTO my_table VALUES('Yudai Jakuzure','Rengecha FSC','Coach',NULL,NULL,'Male','Score 7','7/10',NULL,17.0);
INSERT INTO my_table VALUES('Chokaku Kamegaya','Rengecha FSC','Coach',NULL,NULL,'Male','Score 7','6/11',NULL,36.0);
INSERT INTO my_table VALUES('Yutaka Kyoboku','Okayama Tina FSC','Coach',NULL,NULL,'Male','Score 7','16/9',NULL,51.0);
INSERT INTO my_table VALUES('Riyo Mejiro','Okayama Tina FSC','Coach',NULL,NULL,'Female','Score 7','30/11',NULL,17.0);
INSERT INTO my_table VALUES('Tohta Hotaino','Fukuoka Park FSC','Coach',NULL,NULL,'Male','Score 7','1/10',NULL,22.0);
INSERT INTO my_table VALUES('Miho Kanayumi','Fukuoka Park FSC','Coach',NULL,NULL,'Female','Score 7',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Kogoro Itachi','Star Hiroshima FSC','Coach',NULL,NULL,'Male','Score 8','3/1',NULL,57.0);
INSERT INTO my_table VALUES('Kohaku Shirone',NULL,NULL,NULL,NULL,'Male','Score 14','30/8',NULL,9.0);
INSERT INTO my_table VALUES('Shoya Kijita','Meikoh Wind FSC','Coach',NULL,NULL,'Male','Score 17',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Seiji Gori','Aisei Ride FSC','Coach',NULL,NULL,'Male','Score 17',NULL,NULL,33.0);
INSERT INTO my_table VALUES('Kakeru Uobuchi',NULL,'Coach','Quadruple Lutz',NULL,'Male','Score 23','30/11',NULL,20.0);
INSERT INTO my_table VALUES('Kohei Kamogawa','Lux Higashiyama FSC','Coach',NULL,NULL,'Male','Score 26','14/1',NULL,NULL);
INSERT INTO my_table VALUES('Juna Shiratori',NULL,NULL,NULL,NULL,'Male','Score 27',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Riley Fox','Starfox FSC','Coach','Quadruple Flip',NULL,'Female','Score 27',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Nozomi Yuitsuka',NULL,NULL,NULL,NULL,'Female','Score 1',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Mika Yuitsuka',NULL,NULL,NULL,NULL,'Female','Score 4',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Koichi Kago',NULL,NULL,NULL,NULL,'Male','Score 1',NULL,NULL,NULL);
INSERT INTO my_table VALUES('Yoh Kago',NULL,NULL,NULL,NULL,'Female','Score 1',NULL,NULL,0.0);
INSERT INTO my_table VALUES('Mamoru Sekoma',NULL,NULL,NULL,NULL,'Male','Score 1','28/6',NULL,54.0);
INSERT INTO my_table VALUES('Ito Nedefuji','Rengecha FSC','Skater','Triple Lutz',101.0999999999999944,'Female','Score 7',NULL,'3Lz+3T',NULL);
INSERT INTO my_table VALUES('Momoko Kokonoi','Sendai Square FSC','Skater','Triple Salchow',85.87999999999999546,'Female','Score 30',NULL,'2A+Eu+3S',NULL);
INSERT INTO my_table VALUES('Kino Takaihara','Fukuoka Park FSC','Skater',NULL,NULL,'Female','Score 33',NULL,NULL,NULL);
CREATE TABLE IF NOT EXISTS "character_stats" (
"Character" TEXT,
  "Current club" TEXT,
  "Current skating role" TEXT,
  "Highest known jump" TEXT,
  "Highest known score" TEXT,
  "Gender" TEXT,
  "First appearance" TEXT,
  "Birthday" TEXT,
  "Highest known jump combo" TEXT,
  "Age relative to Inori" TEXT
);
INSERT INTO character_stats VALUES('Inori Yuitsuka','Lux Higashiyama FSC','Skater','Quadruple Salchow','109.88','Female','Score 1','16/4','4S+2T','0');
INSERT INTO character_stats VALUES('Tsukasa Akeuraji','Lux Higashiyama FSC','Coach','Double Lutz','None','Male','Score 1','4/9','None','15');
INSERT INTO character_stats VALUES('Hikaru Kamisaki','Starfox FSC','Skater','Quadruple Lutz','156.54','Female','Score 2','31/1','4T+3T+2T','0');
INSERT INTO character_stats VALUES('Rioh Sonidori','Meikoh Wind FSC','Skater','Triple Toe Loop','91.85','Male','Score 2','20/11','3T+2T','-1');
INSERT INTO character_stats VALUES('Ryoka Miketa','Gravity Sakura-Dori FSC','Skater','Triple Salchow','11.17','Female','Score 3','10/8','3S+2T','-3');
INSERT INTO character_stats VALUES('Sota Inukai','Lux Higashiyama FSC','Skater','None','None','Male','Score 3','25/6','None','-1');
INSERT INTO character_stats VALUES('Yuki Uyama','Lux Higashiyama FSC','Skater','Double Axel','None','Female','Score 3','23/5','None','2');
INSERT INTO character_stats VALUES('Suzu Kamoto','Rengecha FSC','Skater','Triple Axel','110.55','Female','Score 7','3/3','3F+3T+2T','-1');
INSERT INTO character_stats VALUES('Ema Yamato','Rengecha FSC','Skater','Triple Lutz','80.01','Female','Score 7','24/6','2F+2T','-1');
INSERT INTO character_stats VALUES('Seira Shishido','None','Skater','Double Loop','23.37','Female','Score 7','7/5','1Lz+2T','0');
INSERT INTO character_stats VALUES('Miihi Kurosawa','Okayama Tina FSC','Skater','Double Toe Loop','74.32','Female','Score 7','10/6','2T+1T','0');
INSERT INTO character_stats VALUES('Ritsuki Koguma','Okayama Tina FSC','Skater','Double Loop','23.28','Female','Score 7','2/4','2T+1A','-1');
INSERT INTO character_stats VALUES('Kanna Kitora','Fukuoka Park FSC','Skater','Double Toe Loop','23.03','Female','Score 7','23/1','1Lz+2T','-4');
INSERT INTO character_stats VALUES('Yuna Yagi','Meikoh Wind FSC','Skater','Triple Lutz','105.43','Female','Score 16','26/6','3Lz+3Lo','0');
INSERT INTO character_stats VALUES('Manaka Roba','Aisei Ride FSC','Skater','Triple Lutz','72.62','Female','Score 16','3/2','3T+2T+2Lo','0');
INSERT INTO character_stats VALUES('Momoga Takeda','Aisei Ride FSC','Skater','None','68.37','Female','Score 16','30/9','None','1');
INSERT INTO character_stats VALUES('Sakina Anaguma','Takt Toyohashi FSC','Skater','Triple Lutz','69.98','Female','Score 16','10/4','3T+2T+2Lo','-1');
INSERT INTO character_stats VALUES('Main Kobuta','Meijo Crown FSC','Skater','Triple Lutz','81.02','Female','Score 16','3/3','None','0');
INSERT INTO character_stats VALUES('Sana Niwatori','Meijo Crown FSC','Skater','Triple Salchow','63.26','Female','Score 16','1/9','3S+2Lo','0');
INSERT INTO character_stats VALUES('Hina Niwatori','Meijo Crown FSC','Skater','None','50.12','Female','Score 16','1/9','None','0');
INSERT INTO character_stats VALUES('Kurumi Risu','Nagakute Flower FSC','Skater','Triple Salchow','62.43','Female','Score 16','20/7','2A+2T+2Lo','0');
INSERT INTO character_stats VALUES('Yotsuha Ushikawa','Meikoh Wind FSC','Skater','Triple Toe Loop','53.77','Female','Score 16','8/5','3T+2T','0');
INSERT INTO character_stats VALUES('Rinna Sarukawa','Meikoh Wind FSC','Skater','Triple Lutz','80.07','Female','Score 16','14/9','3Lz+2T','1');
INSERT INTO character_stats VALUES('Setsuna Ashikaga','Meijo Crown FSC','Skater','Triple Flip','67.40','Female','Score 16','14/12','3S+2T+2Lo','0');
INSERT INTO character_stats VALUES('Honami Kanie','Ice Tsuruga FSC','Skater','None','64.00','Female','Score 16','21/6','None','-1');
INSERT INTO character_stats VALUES('Waka Umitsuki','Atami SC','Skater','None','49.86','Female','Score 16','3/5','None','-1');
INSERT INTO character_stats VALUES('Noto Tonakai','Kanazawa 21 FSC','Skater','None','69.02','Female','Score 16','9/11','None','1');
INSERT INTO character_stats VALUES('Iruka Okazaki','Aisei Ride FSC','Skater','Triple Lutz','73.83','Female','Score 16','24/8','3F+3T','4');
INSERT INTO character_stats VALUES('Miku Ahiru','None','None','Triple Lutz','91.10','Female','Score 26','None','3F+3T+2Lo','None');
INSERT INTO character_stats VALUES('Ako Koara','Starfox FSC','Skater','Triple Axel','110.40','Female','Score 27','None','None','0');
INSERT INTO character_stats VALUES('Kiyoka Kosuzume','Yamabiko FSC','Skater','Triple Lutz','102.44','Female','Score 27','8/5','3Lz+3T','-1');
INSERT INTO character_stats VALUES('Ran Ogumo','Fukuoka Park FSC','Skater','Triple Lutz','102.03','Female','Score 27','10/8','3Lz+3T+2Lo','1');
INSERT INTO character_stats VALUES('Dahlia Karasuba','Okayama Tina FSC','Skater','None','124.37','Female','Score 33','None','None','None');
INSERT INTO character_stats VALUES('Suzaku Hiyodori','Starfox FSC','Skater','None','None','Male','Score 38','None','None','1');
INSERT INTO character_stats VALUES('Jun Yodaka','None','None','Quadruple Lutz','None','Male','Score 2','30/12','3Lo+3T','24');
INSERT INTO character_stats VALUES('Hitomi Takamine','Lux Higashiyama FSC','Coach','None','None','Female','Score 1','6/2','None','17');
INSERT INTO character_stats VALUES('Mario Nachi','Gravity Sakura-Dori FSC','Coach','Quadruple Salchow','None','Female','Score 3','8/6','None','20');
INSERT INTO character_stats VALUES('Shinichiro Sonidori','Meikoh Wind FSC','Coach','None','None','Male','Score 6','4/5','None','24');
INSERT INTO character_stats VALUES('Yudai Jakuzure','Rengecha FSC','Coach','None','None','Male','Score 7','7/10','None','17');
INSERT INTO character_stats VALUES('Chokaku Kamegaya','Rengecha FSC','Coach','None','None','Male','Score 7','6/11','None','36');
INSERT INTO character_stats VALUES('Yutaka Kyoboku','Okayama Tina FSC','Coach','None','None','Male','Score 7','16/9','None','51');
INSERT INTO character_stats VALUES('Riyo Mejiro','Okayama Tina FSC','Coach','None','None','Female','Score 7','30/11','None','17');
INSERT INTO character_stats VALUES('Tohta Hotaino','Fukuoka Park FSC','Coach','None','None','Male','Score 7','1/10','None','22');
INSERT INTO character_stats VALUES('Miho Kanayumi','Fukuoka Park FSC','Coach','None','None','Female','Score 7','None','None','None');
INSERT INTO character_stats VALUES('Kogoro Itachi','Star Hiroshima FSC','Coach','None','None','Male','Score 8','3/1','None','57');
INSERT INTO character_stats VALUES('Kohaku Shirone','None','None','None','None','Male','Score 14','30/8','None','9');
INSERT INTO character_stats VALUES('Shoya Kijita','Meikoh Wind FSC','Coach','None','None','Male','Score 17','None','None','None');
INSERT INTO character_stats VALUES('Seiji Gori','Aisei Ride FSC','Coach','None','None','Male','Score 17','None','None','33');
INSERT INTO character_stats VALUES('Kakeru Uobuchi','None','Coach','Quadruple Lutz','None','Male','Score 23','30/11','None','20');
INSERT INTO character_stats VALUES('Kohei Kamogawa','Lux Higashiyama FSC','Coach','None','None','Male','Score 26','14/1','None','None');
INSERT INTO character_stats VALUES('Juna Shiratori','None','None','None','None','Male','Score 27','None','None','None');
INSERT INTO character_stats VALUES('Riley Fox','Starfox FSC','Coach','Quadruple Flip','None','Female','Score 27','None','None','None');
INSERT INTO character_stats VALUES('Nozomi Yuitsuka','None','None','None','None','Female','Score 1','None','None','None');
INSERT INTO character_stats VALUES('Mika Yuitsuka','None','None','None','None','Female','Score 4','None','None','None');
INSERT INTO character_stats VALUES('Koichi Kago','None','None','None','None','Male','Score 1','None','None','None');
INSERT INTO character_stats VALUES('Yoh Kago','None','None','None','None','Female','Score 1','None','None','0');
INSERT INTO character_stats VALUES('Mamoru Sekoma','None','None','None','None','Male','Score 1','28/6','None','54');
INSERT INTO character_stats VALUES('Ito Nedefuji','Rengecha FSC','Skater','Triple Lutz','101.10','Female','Score 7','None','3Lz+3T','None');
INSERT INTO character_stats VALUES('Momoko Kokonoi','Sendai Square FSC','Skater','Triple Salchow','85.88','Female','Score 30','None','2A+Eu+3S','None');
INSERT INTO character_stats VALUES('Kino Takaihara','Fukuoka Park FSC','Skater','None','None','Female','Score 33','None','None','None');
COMMIT;
