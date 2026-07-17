const { Tasks } = require('./db');

const seedTasks = [
  {
    title: 'Create a Demo Account on TradingView',
    description: 'TradingView is the most popular charting platform for traders. Creating a free account is essential for charting and technical analysis exercises.',
    category: 'Technical Analysis',
    difficulty: 'easy',
    rewardPoints: 100,
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    estTime: '15 mins',
    steps: [
      'Open the official TradingView website.',
      'Click on Get Started and sign up for a free account.',
      'Set up your profile and open any candlestick chart (e.g. BTCUSD or AAPL).',
      'Take a screenshot of your active chart displaying your username in the top left.',
      'Upload the screenshot here as proof of completion.'
    ],
    links: {
      website: 'https://www.tradingview.com',
      youtubeTutorial: 'https://www.youtube.com/watch?v=A3e1eZ94L1M',
      docLink: 'https://www.tradingview.com/support/solutions/43000501659-how-to-start-using-tradingview/'
    },
    status: 'open'
  },
  {
    title: 'Identify Support & Resistance on BTC Daily Chart',
    description: 'Support and resistance are key concepts in technical analysis. This task tests your ability to identify price floors and price ceilings on the Bitcoin daily chart.',
    category: 'Crypto Trading',
    difficulty: 'medium',
    rewardPoints: 250,
    dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
    estTime: '30 mins',
    steps: [
      'Open the BTCUSD daily chart on TradingView.',
      'Identify the major support zone (where price has bounced up multiple times) and major resistance zone (where price has reversed down multiple times).',
      'Draw horizontal lines or rectangles marking these zones.',
      'Take a screenshot showing these drawn lines clearly.',
      'Submit the screenshot link or upload the image file to complete the task.'
    ],
    links: {
      website: 'https://www.tradingview.com/chart/?symbol=BINANCE:BTCUSDT',
      youtubeTutorial: 'https://www.youtube.com/watch?v=qwt_rK49s5A',
      docLink: 'https://www.investopedia.com/trading/support-and-resistance-basics/'
    },
    status: 'open'
  },
  {
    title: 'Calculate Position Sizing & Risk Management',
    description: 'Risk management is the single most important factor in long-term trading survival. Calculate position sizes based on capital, stop loss, and trade risk.',
    category: 'Risk Management',
    difficulty: 'hard',
    rewardPoints: 400,
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    estTime: '45 mins',
    steps: [
      'Read the position sizing documentation provided in the links.',
      'Assume a total trading account size of $10,000.',
      'Your risk per trade is strictly 1.5% of your capital.',
      'You enter EURUSD at 1.0900 with a stop loss at 1.0850 (50 pips).',
      'Calculate: (1) Total Dollar Risk, (2) Standard Lot Size to trade.',
      'Write down your step-by-step formula and result on a document or paper, take a screenshot or PDF, and upload it.'
    ],
    links: {
      docLink: 'https://www.investopedia.com/articles/forex/06/positionsizing.asp',
      pdfLink: 'https://cdn.corporatefinanceinstitute.com/assets/position-sizing.pdf'
    },
    status: 'open'
  }
];

const runSeed = async () => {
  try {
    const taskCount = await Tasks.countDocuments({});
    if (taskCount === 0) {
      console.log('Seeding default trading tasks...');
      for (const task of seedTasks) {
        await Tasks.create(task);
      }
      console.log('Successfully seeded default tasks.');
    }
  } catch (err) {
    console.error('Error seeding tasks:', err);
  }
};

module.exports = { runSeed };
