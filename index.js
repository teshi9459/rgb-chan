import {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  PermissionFlagsBits,
  REST,
  Routes,
  MessageFlags,
} from "discord.js";
import { config } from "dotenv";

config();

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const commands = [
  new SlashCommandBuilder()
    .setName("changecolor")
    .setDescription("Ändere oder erstelle deine persönliche Farbrolle")
    .addStringOption((option) =>
      option
        .setName("hex")
        .setDescription("Hex-Farbcode (z.B. #FF5733 oder FF5733)")
        .setRequired(true)
    )
    .toJSON(),
];

// Hilfsfunktion: Validiere Hex-Farbcode
function validateHexColor(hex) {
  // Entferne # falls vorhanden
  hex = hex.replace("#", "");

  // Prüfe ob gültiger Hex-Code
  const hexRegex = /^[0-9A-Fa-f]{6}$/;
  if (!hexRegex.test(hex)) {
    return null;
  }

  return parseInt(hex, 16);
}

// Hilfsfunktion: Finde oder erstelle Rolle
async function getOrCreateUserRole(guild, member) {
  const roleName = member.user.username;

  // Suche nach existierender Rolle mit dem Username
  let role = guild.roles.cache.find((r) => r.name === roleName && !r.managed);

  if (!role) {
    // Erstelle neue Rolle
    role = await guild.roles.create({
      name: roleName,
      color: 0x000000, // Standardfarbe schwarz
      reason: `Persönliche Farbrolle für ${member.user.username}`,
    });
  }

  return role;
}

client.once("clientReady", async () => {
  console.log(`Bot ist eingeloggt als ${client.user.tag}`);

  // Registriere Slash Commands
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

  try {
    console.log("Registriere Slash Commands...");

    await rest.put(Routes.applicationCommands(client.user.id), {
      body: commands,
    });

    console.log("Slash Commands erfolgreich registriert!");
  } catch (error) {
    console.error("Fehler beim Registrieren der Commands:", error);
  }
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "changecolor") {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    try {
      const hexInput = interaction.options.getString("hex");
      const colorValue = validateHexColor(hexInput);

      if (colorValue === null) {
        await interaction.editReply({
          content:
            "❌ Ungültiger Hex-Farbcode! Verwende das Format: #FF5733 oder FF5733",
        });
        return;
      }

      // Prüfe Bot-Permissions
      const botMember = interaction.guild.members.me;
      if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
        await interaction.editReply({
          content: "❌ Ich habe keine Berechtigung, Rollen zu verwalten!",
        });
        return;
      }

      const member = interaction.member;
      const role = await getOrCreateUserRole(interaction.guild, member);

      // Aktualisiere Rollenfarbe
      const hexColor = `#${hexInput.replace("#", "")}`;
      await role.edit(
        {
          colors: {
            primaryColor: hexColor,
          },
        },
        {
          reason: `Farbänderung durch ${member.user.username}`,
        }
      );

      // Füge Rolle dem Nutzer hinzu, falls noch nicht vorhanden
      if (!member.roles.cache.has(role.id)) {
        await member.roles.add(role);
      }

      // Stelle sicher, dass die Rolle unter der Bot-Rolle ist
      const botHighestRole = botMember.roles.highest;
      if (role.position >= botHighestRole.position) {
        await role.setPosition(botHighestRole.position - 1);
      }

      await interaction.editReply({
        content: `✅ Deine Farbroller **${role.name}** wurde auf \`#${hexInput
          .replace("#", "")
          .toUpperCase()}\` gesetzt!`,
      });
    } catch (error) {
      console.error("Fehler beim Verarbeiten des Commands:", error);

      await interaction.editReply({
        content:
          "❌ Ein Fehler ist aufgetreten. Stelle sicher, dass die Bot-Rolle über deiner Rolle steht!",
      });
    }
  }
});

// Error handling
client.on("error", (error) => {
  console.error("Discord Client Error:", error);
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);
});

client.login(process.env.DISCORD_TOKEN);
