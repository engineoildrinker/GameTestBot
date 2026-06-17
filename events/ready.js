const { ActivityType } = require('discord.js');

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`✅ Logged in as ${client.user.tag}`);
    const activities = [
      { name: 'over the server 👀', type: ActivityType.Watching },
      { name: '-help | GameTestBot', type: ActivityType.Playing },
      { name: 'for rule breakers 🔨', type: ActivityType.Watching },
    ];
    let i = 0;
    const rotate = () => {
      client.user.setActivity(activities[i % activities.length]);
      i++;
    };
    rotate();
    setInterval(rotate, 15000);
  }
};
