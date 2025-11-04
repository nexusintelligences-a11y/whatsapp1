import type { Express } from "express";
import { storage } from "./storage";
import { insertConfigurationSchema } from "@shared/schema";

export function registerRoutes(app: Express) {
  // Configuration endpoints
  app.post("/api/config", async (req, res) => {
    try {
      const config = insertConfigurationSchema.parse(req.body);
      const savedConfig = await storage.setConfiguration(config);
      res.json({ success: true, config: savedConfig });
    } catch (error: any) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.get("/api/config/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const config = await storage.getConfiguration(userId);
      if (!config) {
        return res.status(404).json({ success: false, error: "Configuration not found" });
      }
      res.json({ success: true, config });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // Generic Evolution API proxy
  app.post("/api/evolution/proxy", async (req, res) => {
    try {
      const { userId, method = "GET", endpoint, body } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config) {
        return res.status(400).json({ error: "Evolution API not configured" });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);
      const finalEndpoint = endpoint || `/instance/connectionState/${encodedInstance}`;
      const url = `${baseUrl}${finalEndpoint}`;

      console.log("Making request to Evolution API:", { url, method });

      const response = await fetch(url, {
        method,
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const responseText = await response.text();
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw: responseText };
      }

      res.json({
        success: response.ok,
        status: response.status,
        data: responseData,
      });
    } catch (error: any) {
      console.error("Evolution proxy error:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Fetch chats
  app.post("/api/evolution/chats", async (req, res) => {
    try {
      const { userId } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config) {
        return res.status(400).json({ error: "Evolution API not configured" });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);
      const url = `${baseUrl}/chat/findChats/${encodedInstance}`;

      console.log("Fetching chats from:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
      });

      const responseText = await response.text();
      let chatsData;
      try {
        chatsData = JSON.parse(responseText);
      } catch {
        chatsData = { raw: responseText };
      }

      if (!response.ok) {
        return res.json({
          success: false,
          error: `API returned status ${response.status}`,
          details: responseText,
        });
      }

      // Log first chat to see structure
      if (Array.isArray(chatsData) && chatsData.length > 0) {
        console.log("📊 Sample chat structure:", JSON.stringify(chatsData[0], null, 2));
        console.log("📊 Sample chat keys:", Object.keys(chatsData[0]));
      }

      res.json({
        success: true,
        chats: chatsData,
      });
    } catch (error: any) {
      console.error("Error fetching chats:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Fetch contacts
  app.post("/api/evolution/contacts", async (req, res) => {
    try {
      const { userId } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config) {
        return res.status(400).json({ error: "Evolution API not configured" });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);
      const url = `${baseUrl}/chat/findContacts/${encodedInstance}`;

      console.log("Fetching contacts from:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      const responseData = await response.json();

      if (!response.ok) {
        return res.json({
          success: false,
          error: `Evolution API error: ${response.status}`,
          data: responseData,
        });
      }

      const contacts = Array.isArray(responseData) ? responseData : responseData.contacts || [];

      res.json({
        success: true,
        contacts: contacts,
      });
    } catch (error: any) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Fetch messages for a chat
  app.post("/api/evolution/messages", async (req, res) => {
    try {
      const { userId, chatId } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config || !chatId) {
        return res.status(400).json({ 
          error: "Missing required parameters: userId or chatId" 
        });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);
      const url = `${baseUrl}/chat/findMessages/${encodedInstance}`;

      console.log("Fetching messages from:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          where: {
            key: {
              remoteJid: chatId,
            },
          },
          limit: 100,
        }),
      });

      const responseText = await response.text();
      let messagesData;
      try {
        messagesData = JSON.parse(responseText);
      } catch {
        messagesData = { raw: responseText };
      }

      if (!response.ok) {
        return res.json({
          success: false,
          error: `API returned status ${response.status}`,
          details: responseText,
        });
      }

      // Extract records array
      let messages: any[] = [];
      if (Array.isArray(messagesData)) {
        messages = messagesData;
      } else if (messagesData?.messages?.records) {
        messages = messagesData.messages.records;
      } else if (messagesData?.records) {
        messages = messagesData.records;
      } else if (messagesData?.messages && Array.isArray(messagesData.messages)) {
        messages = messagesData.messages;
      }

      res.json({
        success: true,
        messages: messages,
      });
    } catch (error: any) {
      console.error("Error fetching messages:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Send text message
  app.post("/api/evolution/send-message", async (req, res) => {
    try {
      const { userId, number, text } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config || !number || !text) {
        return res.status(400).json({
          success: false,
          error: "Missing required parameters",
          details: "userId, number, and text are required",
        });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);

      // Clean number (remove @s.whatsapp.net if exists)
      let cleanNumber = number;
      if (cleanNumber.includes("@")) {
        cleanNumber = cleanNumber.split("@")[0];
      }

      const url = `${baseUrl}/message/sendText/${encodedInstance}`;

      console.log("Sending message to:", url, "number:", cleanNumber);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          number: cleanNumber,
          text: text,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        let errorMessage = `API returned status ${response.status}`;
        let errorDetails = responseText;

        try {
          const errorData = JSON.parse(responseText);
          if (errorData?.response?.message === "Connection Closed") {
            errorMessage = "WhatsApp não está conectado. Por favor, conecte sua instância primeiro.";
          } else if (errorData?.error) {
            errorMessage = errorData.error;
          }
          errorDetails = JSON.stringify(errorData);
        } catch (parseError) {
          // ignore parse errors
        }

        return res.json({
          success: false,
          error: errorMessage,
          details: errorDetails,
        });
      }

      let messageData;
      try {
        messageData = JSON.parse(responseText);
      } catch {
        messageData = { raw: responseText };
      }

      res.json({
        success: true,
        data: messageData,
      });
    } catch (error: any) {
      console.error("Error sending message:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Send media (image, video, document)
  app.post("/api/evolution/send-media", async (req, res) => {
    try {
      const { userId, number, mediatype, mimetype, media, caption, fileName } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config || !number || !mediatype || !mimetype || !media) {
        return res.status(400).json({
          success: false,
          error: "Missing required parameters",
          details: "userId, number, mediatype, mimetype, and media are required",
        });
      }

      if (!["image", "video", "document"].includes(mediatype)) {
        return res.status(400).json({
          success: false,
          error: "Invalid mediatype",
          details: 'mediatype must be "image", "video", or "document"',
        });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);

      // Clean number
      let cleanNumber = number;
      if (cleanNumber.includes("@")) {
        cleanNumber = cleanNumber.split("@")[0];
      }

      const url = `${baseUrl}/message/sendMedia/${encodedInstance}`;

      console.log("Sending media to:", url, "type:", mediatype);

      const requestBody: any = {
        number: cleanNumber,
        mediatype,
        mimetype,
        media,
      };

      if (caption) {
        requestBody.caption = caption;
      }

      if (fileName && mediatype === "document") {
        requestBody.fileName = fileName;
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const responseText = await response.text();

      if (!response.ok) {
        let errorMessage = `API returned status ${response.status}`;
        let errorDetails = responseText;

        try {
          const errorData = JSON.parse(responseText);
          if (errorData?.response?.message === "Connection Closed") {
            errorMessage = "WhatsApp não está conectado.";
          } else if (errorData?.error) {
            errorMessage = errorData.error;
          }
          errorDetails = JSON.stringify(errorData);
        } catch (parseError) {
          // ignore
        }

        return res.json({
          success: false,
          error: errorMessage,
          details: errorDetails,
        });
      }

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw: responseText };
      }

      res.json({
        success: true,
        data: responseData,
      });
    } catch (error: any) {
      console.error("Error sending media:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Send audio
  app.post("/api/evolution/send-audio", async (req, res) => {
    try {
      const { userId, number, audioBase64 } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config || !number || !audioBase64) {
        return res.status(400).json({
          error: "Missing required parameters",
        });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);
      const url = `${baseUrl}/message/sendWhatsAppAudio/${encodedInstance}`;

      console.log("Sending audio to:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          number: number,
          audio: audioBase64,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        return res.json({
          success: false,
          error: `API returned status ${response.status}`,
          details: responseText,
        });
      }

      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { raw: responseText };
      }

      res.json({
        success: true,
        data: responseData,
      });
    } catch (error: any) {
      console.error("Error sending audio:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // Proxy media (download media from Evolution API)
  app.post("/api/evolution/proxy-media", async (req, res) => {
    try {
      const { userId, messageKey } = req.body;

      const config = await storage.getConfiguration(userId || "default");
      if (!config || !messageKey) {
        return res.status(400).json({
          error: "Missing required parameters: userId or messageKey",
        });
      }

      const baseUrl = config.apiUrlWhatsapp.replace(/\/$/, "");
      const encodedInstance = encodeURIComponent(config.instanceWhatsapp);
      const url = `${baseUrl}/chat/getBase64FromMediaMessage/${encodedInstance}`;

      console.log("Downloading media from:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          apikey: config.apiKeyWhatsapp,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: {
            key: messageKey,
          },
          convertToMp4: false,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        return res.json({
          success: false,
          error: `API returned status ${response.status}`,
          details: responseText,
        });
      }

      let mediaData;
      try {
        mediaData = JSON.parse(responseText);
      } catch {
        mediaData = { raw: responseText };
      }

      res.json({
        success: true,
        base64: mediaData.base64,
        mimetype: mediaData.mimetype,
      });
    } catch (error: any) {
      console.error("Error downloading media:", error);
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });
}
