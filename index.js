require('dotenv').config();

const ffmpeg = require('ffmpeg-static');
process.env.FFMPEG_PATH = ffmpeg;

const {
  Client,
  GatewayIntentBits
} = require('discord.js');

const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  entersState,
  VoiceConnectionStatus
} = require('@discordjs/voice');

const play = require('play-dl');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const player = createAudioPlayer();

client.once('ready', () => {
  console.log(`✅ Bot ready: ${client.user.tag}`);
});

client.on('messageCreate', async (msg) => {
  if (msg.author.bot) return;

  const args = msg.content.split(" ");
  const cmd = args[0];

  if (cmd === "play") {
    const query = args.slice(1).join(" ");
    if (!query) return msg.reply("Masukin lagu!");

    const vc = msg.member.voice.channel;
    if (!vc) return msg.reply("Masuk VC dulu!");

    const connection = joinVoiceChannel({
      channelId: vc.id,
      guildId: msg.guild.id,
      adapterCreator: msg.guild.voiceAdapterCreator,
      selfDeaf: false
    });

    try {
      await entersState(connection, VoiceConnectionStatus.Ready, 20000);

      const stream = await play.stream(query);
      const resource = createAudioResource(stream.stream, {
        inputType: stream.type
      });

      player.play(resource);
      connection.subscribe(player);

      msg.reply(`🎵 Playing: ${query}`);
    } catch (err) {
      console.log(err);
      msg.reply("❌ Gagal play lagu");
    }
  }

  if (cmd === "stop") {
    player.stop();
    msg.reply("⏹️ Stop");
  }
});

client.login(process.env.TOKEN);