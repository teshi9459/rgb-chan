import {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  PermissionFlagsBits,
  REST,
  Routes,
  MessageFlags,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
} from "discord.js";
import { config } from "dotenv";
import { createCanvas } from "canvas";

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

// Hilfsfunktion: Generiere Farb-Vorschau PNG
async function generateColorPreview(username, hexColor) {
  const canvas = createCanvas(600, 120);
  const ctx = canvas.getContext("2d");

  // Discord-Grau Hintergrund (#2b2d31 ist das Discord Dark Theme Grau)
  ctx.fillStyle = "#2b2d31";
  ctx.fillRect(0, 0, 600, 120);

  // Username in der gewählten Farbe
  ctx.fillStyle = hexColor;
  ctx.font = "600 52px 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(username, 300, 60);

  // Gib PNG Buffer zurück
  return canvas.toBuffer("image/png");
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
      const hexColor = `#${hexInput.replace("#", "")}`;

      // Generiere Vorschau-Bild
      const previewImage = await generateColorPreview(
        member.user.username,
        hexColor
      );

      // Erstelle Embed mit Vorschau
      const embed = new EmbedBuilder()
        .setColor(colorValue)
        .setTitle("🎨 Farb-Vorschau")
        .setDescription(
          `Möchtest du deine Rolle auf **${hexColor.toUpperCase()}** ändern?`
        )
        .setImage("attachment://preview.png")
        .setTimestamp();

      // Erstelle Bestätigungs-Buttons
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`confirm_${interaction.user.id}`)
          .setLabel("Bestätigen")
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`cancel_${interaction.user.id}`)
          .setLabel("Abbrechen")
          .setStyle(ButtonStyle.Danger)
      );

      // Sende Vorschau mit Buttons
      const message = await interaction.editReply({
        embeds: [embed],
        components: [row],
        files: [{ attachment: previewImage, name: "preview.png" }],
      });

      try {
        // Warte auf Button-Klick (30 Sekunden Timeout)
        const buttonInteraction = await message.awaitMessageComponent({
          componentType: ComponentType.Button,
          filter: (i) => i.user.id === interaction.user.id,
          time: 30000,
        });

        if (buttonInteraction.customId === `confirm_${interaction.user.id}`) {
          // Bestätigt - Farbe ändern
          await buttonInteraction.deferUpdate();

          const role = await getOrCreateUserRole(interaction.guild, member);

          // Aktualisiere Rollenfarbe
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
            content: `✅ Deine Farbrolle **${role.name}** wurde auf \`${hexColor.toUpperCase()}\` gesetzt!`,
            embeds: [],
            components: [],
            files: [],
          });
        } else {
          // Abgebrochen
          await buttonInteraction.deferUpdate();
          await interaction.editReply({
            content: "❌ Farbänderung abgebrochen.",
            embeds: [],
            components: [],
            files: [],
          });
        }
      } catch (error) {
        // Timeout
        await interaction.editReply({
          content: "⏱️ Bestätigung abgelaufen. Bitte versuche es erneut.",
          embeds: [],
          components: [],
          files: [],
        });
      }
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
