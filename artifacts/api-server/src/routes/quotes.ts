import { Router, type IRouter } from "express";

const router: IRouter = Router();

const quotes = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Consistency is the key to achieving and maintaining momentum.", author: "Darren Hardy" },
  { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "The best time to post was yesterday. The next best time is now.", author: "Anonymous" },
  { text: "Your content is the voice of your brand, make it count.", author: "Anonymous" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "Engage, enlighten, encourage and especially just be yourself.", author: "Susan Cooper" },
  { text: "Content is fire; social media is gasoline.", author: "Jay Baer" },
  { text: "Great content is the best sales tool in the world.", author: "Marcus Sheridan" },
  { text: "Either write something worth reading or do something worth writing about.", author: "Benjamin Franklin" },
  { text: "Done is better than perfect.", author: "Sheryl Sandberg" },
];

let currentIndex = Math.floor(Math.random() * quotes.length);

router.get("/", (_req, res) => {
  const quote = quotes[currentIndex];
  currentIndex = (currentIndex + 1) % quotes.length;
  res.json(quote);
});

export default router;
