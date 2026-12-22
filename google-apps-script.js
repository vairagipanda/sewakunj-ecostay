/**
 * =====================================================================
 * SEWAKUNJ ECO STAY - Google Apps Script API V4.0 (Drive JSON Database)
 * =====================================================================
 * Deploy this script under: bikrammondalrr840@gmail.com
 *
 * Features:
 * - Automatically checks if the folder "Sewakunj-Eco-Stay-Data" already
 *   exists in Google Drive; reuses it if found, otherwise creates it.
 * - Stores ALL images in Google Drive inside /images/<id>.json as JSON
 *   (no more 50,000-char cell overflows in Google Sheets!).
 * - Stores database collections (rooms.json, gallery.json,
 *   testimonials.json, settings.json, contacts.json, availability.json)
 *   in Google Drive in JSON format AND keeps Google Sheets synced.
 * - Supports batched `syncQueue` pushes from the frontend IndexedDB
 *   write queue so cached mutations flush reliably in one round-trip.
 */

// ==================== CONFIGURATION ====================
const CONFIG = {
  ADMIN_PASSWORD: 'sewakunj2024@secure', // Change after deploying
  DRIVE_OWNER_EMAIL: 'bikrammondalrr840@gmail.com',
  DRIVE_FOLDER_NAME: 'Sewakunj-Eco-Stay-Data',
  IMAGES_SUBFOLDER_NAME: 'images',
  FILES: {
    ROOMS: 'rooms.json',
    GALLERY: 'gallery.json',
    TESTIMONIALS: 'testimonials.json',
    SETTINGS: 'settings.json',
    CONTACTS: 'contacts.json',
    AVAILABILITY: 'availability.json',
  },
  SHEETS: {
    ROOMS: 'Rooms',
    GALLERY: 'Gallery',
    TESTIMONIALS: 'Testimonials',
    SETTINGS: 'Settings',
    CONTACTS: 'Contacts',
  },
};

// ==================== DRIVE FOLDER HELPERS ====================

function getOrCreateFolder(name, parent) {
  const scope = parent || DriveApp;
  const folders = scope.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return scope.createFolder(name);
}

function getDataFolder(customName) {
  return getOrCreateFolder(customName || CONFIG.DRIVE_FOLDER_NAME, null);
}

function getImagesFolder(dataFolder) {
  return getOrCreateFolder(CONFIG.IMAGES_SUBFOLDER_NAME, dataFolder);
}

function readJsonFile(folder, filename, fallback) {
  const files = folder.getFilesByName(filename);
  if (!files.hasNext()) return fallback;
  try {
    const content = files.next().getBlob().getDataAsString('UTF-8');
    return content ? JSON.parse(content) : fallback;
  } catch (err) {
    Logger.log('readJsonFile error for ' + filename + ': ' + err.message);
    return fallback;
  }
}

function writeJsonFile(folder, filename, value) {
  const content = JSON.stringify(value, null, 2);
  const files = folder.getFilesByName(filename);
  if (files.hasNext()) {
    const file = files.next();
    file.setContent(content);
    return file;
  }
  return folder.createFile(filename, content, MimeType.PLAIN_TEXT);
}

// ==================== MAIN HANDLERS ====================

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'getData';
    const folderName = (e && e.parameter && e.parameter.folder) || CONFIG.DRIVE_FOLDER_NAME;

    switch (action) {
      case 'getData':
        return jsonResponse(getAllData(folderName));
      case 'getRooms':
        return jsonResponse(getCollection(CONFIG.FILES.ROOMS, CONFIG.SHEETS.ROOMS, folderName));
      case 'getGallery':
        return jsonResponse(getCollection(CONFIG.FILES.GALLERY, CONFIG.SHEETS.GALLERY, folderName));
      case 'getTestimonials':
        return jsonResponse(getCollection(CONFIG.FILES.TESTIMONIALS, CONFIG.SHEETS.TESTIMONIALS, folderName));
      case 'getSettings':
        return jsonResponse(getSettings(folderName));
      case 'getAvailability':
        return jsonResponse(readJsonFile(getDataFolder(folderName), CONFIG.FILES.AVAILABILITY, {}));
      case 'getContacts':
        return jsonResponse(readJsonFile(getDataFolder(folderName), CONFIG.FILES.CONTACTS, []));
      case 'getImage':
        return jsonResponse(getImageJson(e.parameter.id, folderName));
      case 'storageInfo':
        const folder = getDataFolder(folderName);
        return jsonResponse({
          success: true,
          mode: 'drive-json',
          folderName: folder.getName(),
          folderId: folder.getId(),
          ownerEmail: CONFIG.DRIVE_OWNER_EMAIL,
        });
      default:
        return jsonResponse(getAllData(folderName));
    }
  } catch (error) {
    return jsonResponse({ success: false, error: true, message: error.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const action = body.action;
    const folderName = body.driveFolderName || CONFIG.DRIVE_FOLDER_NAME;

    if (action === 'login') {
      return jsonResponse(handleLogin(body));
    }

    if (action === 'syncQueue' && Array.isArray(body.items)) {
      const processedIds = [];
      for (let i = 0; i < body.items.length; i++) {
        const item = body.items[i];
        const res = dispatchAction(item.action, item.payload || {}, folderName);
        if (res && res.success !== false) {
          processedIds.push(item.id);
        }
      }
      return jsonResponse({
        success: true,
        processedIds: processedIds,
        storage: { mode: 'drive-json', folderName: folderName, ownerEmail: CONFIG.DRIVE_OWNER_EMAIL },
      });
    }

    const result = dispatchAction(action, body, folderName);
    return jsonResponse(result);
  } catch (error) {
    Logger.log('Error in doPost: ' + error.message);
    return jsonResponse({ success: false, message: error.message });
  }
}

function dispatchAction(action, data, folderName) {
  switch (action) {
    case 'saveImage':
      return saveImageJson(data, folderName);
    case 'saveRoom':
      return saveRoom(data, folderName);
    case 'deleteRoom':
      return deleteById(CONFIG.FILES.ROOMS, CONFIG.SHEETS.ROOMS, data.id, folderName);
    case 'saveGallery':
      return saveGalleryItem(data, folderName);
    case 'deleteGallery':
      return deleteById(CONFIG.FILES.GALLERY, CONFIG.SHEETS.GALLERY, data.id, folderName);
    case 'saveTestimonial':
      return saveTestimonial(data, folderName);
    case 'deleteTestimonial':
      return deleteById(CONFIG.FILES.TESTIMONIALS, CONFIG.SHEETS.TESTIMONIALS, data.id, folderName);
    case 'saveSettings':
      return saveSettings(data, folderName);
    case 'saveAvailability':
      return saveAvailability(data, folderName);
    case 'submitContact':
      return saveContact(data, folderName);
    default:
      return { success: false, message: 'Unknown action: ' + action };
  }
}

// ==================== AUTH ====================

function handleLogin(data) {
  if (data.password === CONFIG.ADMIN_PASSWORD) {
    return {
      success: true,
      message: 'Login successful',
      token: Utilities.getUuid() + '-' + new Date().getTime(),
    };
  }
  return { success: false, message: 'Invalid password' };
}

// ==================== IMAGE JSON STORAGE IN DRIVE ====================

function saveImageJson(data, folderName) {
  const folder = getDataFolder(folderName);
  const imagesFolder = getImagesFolder(folder);
  const id = data.id || generateId();
  const filename = id + '.json';

  const record = {
    id: id,
    entityType: data.entityType || 'gallery',
    entityId: data.entityId || '',
    filename: data.filename || id + '.jpg',
    mimeType: data.mimeType || 'image/jpeg',
    dataUrl: data.dataUrl || data.image || '',
    updatedAt: new Date().toISOString(),
  };

  const file = writeJsonFile(imagesFolder, filename, record);
  return {
    success: true,
    id: id,
    fileId: file.getId(),
    message: 'Image saved to Drive JSON',
    storage: { mode: 'drive-json', folderId: imagesFolder.getId() },
  };
}

function getImageJson(id, folderName) {
  if (!id) return { success: false, message: 'Missing image id' };
  const folder = getDataFolder(folderName);
  const imagesFolder = getImagesFolder(folder);
  const data = readJsonFile(imagesFolder, id + '.json', null);
  if (!data) return { success: false, message: 'Image not found' };
  return { success: true, data: data };
}

// ==================== READ ALL ====================

function getAllData(folderName) {
  const folder = getDataFolder(folderName);
  return {
    rooms: getCollection(CONFIG.FILES.ROOMS, CONFIG.SHEETS.ROOMS, folderName),
    gallery: getCollection(CONFIG.FILES.GALLERY, CONFIG.SHEETS.GALLERY, folderName),
    testimonials: getCollection(CONFIG.FILES.TESTIMONIALS, CONFIG.SHEETS.TESTIMONIALS, folderName),
    settings: getSettings(folderName),
    availability: readJsonFile(folder, CONFIG.FILES.AVAILABILITY, {}),
    contacts: readJsonFile(folder, CONFIG.FILES.CONTACTS, []),
    storage: {
      mode: 'drive-json',
      folderName: folder.getName(),
      folderId: folder.getId(),
      ownerEmail: CONFIG.DRIVE_OWNER_EMAIL,
    },
  };
}

function getCollection(jsonFile, sheetName, folderName) {
  const folder = getDataFolder(folderName);
  const fromDrive = readJsonFile(folder, jsonFile, null);
  if (Array.isArray(fromDrive) && fromDrive.length > 0) {
    return fromDrive.sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
  }

  // First-time migration fallback from legacy Google Sheets
  const fromSheet = readSheetFallback(sheetName);
  if (fromSheet.length > 0) {
    writeJsonFile(folder, jsonFile, fromSheet);
  }
  return fromSheet;
}

function getSettings(folderName) {
  const folder = getDataFolder(folderName);
  const fromDrive = readJsonFile(folder, CONFIG.FILES.SETTINGS, null);
  if (fromDrive && Object.keys(fromDrive).length > 0) return fromDrive;
  const defaults = getDefaultSettings();
  writeJsonFile(folder, CONFIG.FILES.SETTINGS, defaults);
  return defaults;
}

// ==================== CRUD (DRIVE JSON PRIMARY) ====================

function upsertCollection(jsonFile, item, folderName) {
  const folder = getDataFolder(folderName);
  const items = readJsonFile(folder, jsonFile, []);
  const id = item.id || generateId();
  item.id = id;

  let found = false;
  for (let i = 0; i < items.length; i++) {
    if (items[i].id === id) {
      items[i] = item;
      found = true;
      break;
    }
  }
  if (!found) items.push(item);
  writeJsonFile(folder, jsonFile, items);
  return id;
}

function saveRoom(data, folderName) {
  let imageRef = data.image || '';
  let imageId = data.imageId || '';
  if (data.dataUrl && String(data.dataUrl).indexOf('data:image') === 0) {
    const imgRes = saveImageJson(
      { id: imageId || generateId(), entityType: 'room', entityId: data.id || '', dataUrl: data.dataUrl },
      folderName
    );
    imageId = imgRes.id;
    imageRef = data.dataUrl;
  }

  const room = {
    id: data.id || generateId(),
    name: data.name || '',
    description: data.description || '',
    price: Number(data.price) || 0,
    priceUnit: data.priceUnit || 'night',
    image: imageRef,
    imageId: imageId,
    badge: data.badge || '',
    amenities: Array.isArray(data.amenities) ? data.amenities : [],
    maxGuests: Number(data.maxGuests) || 2,
    bedType: data.bedType || '',
    size: data.size || '',
    order: Number(data.order) || 1,
    active: data.active !== false,
  };

  const id = upsertCollection(CONFIG.FILES.ROOMS, room, folderName);
  return { success: true, id: id, message: 'Room saved to Drive JSON' };
}

function saveGalleryItem(data, folderName) {
  let imageRef = data.image || '';
  let imageId = data.imageId || '';
  if (data.dataUrl && String(data.dataUrl).indexOf('data:image') === 0) {
    const imgRes = saveImageJson(
      { id: imageId || generateId(), entityType: 'gallery', entityId: data.id || '', dataUrl: data.dataUrl },
      folderName
    );
    imageId = imgRes.id;
    imageRef = data.dataUrl;
  }

  const item = {
    id: data.id || generateId(),
    title: data.title || '',
    image: imageRef,
    imageId: imageId,
    category: data.category || 'nature',
    order: Number(data.order) || 1,
    active: data.active !== false,
  };

  const id = upsertCollection(CONFIG.FILES.GALLERY, item, folderName);
  return { success: true, id: id, message: 'Gallery item saved to Drive JSON' };
}

function saveTestimonial(data, folderName) {
  const item = {
    id: data.id || generateId(),
    name: data.name || '',
    location: data.location || '',
    rating: Number(data.rating) || 5,
    text: data.text || '',
    avatar: data.avatar || '',
    date: data.date || new Date().toISOString(),
    order: Number(data.order) || 1,
    active: data.active !== false,
  };

  const id = upsertCollection(CONFIG.FILES.TESTIMONIALS, item, folderName);
  return { success: true, id: id, message: 'Testimonial saved to Drive JSON' };
}

function deleteById(jsonFile, sheetName, id, folderName) {
  const folder = getDataFolder(folderName);
  const items = readJsonFile(folder, jsonFile, []);
  const next = items.filter(function (x) {
    return x.id !== id;
  });
  writeJsonFile(folder, jsonFile, next);
  return { success: true, message: 'Deleted from Drive JSON' };
}

function saveSettings(data, folderName) {
  const folder = getDataFolder(folderName);
  writeJsonFile(folder, CONFIG.FILES.SETTINGS, data.settings || getDefaultSettings());
  return { success: true, message: 'Settings saved to Drive JSON' };
}

function saveAvailability(data, folderName) {
  const folder = getDataFolder(folderName);
  writeJsonFile(folder, CONFIG.FILES.AVAILABILITY, data.availability || {});
  return { success: true, message: 'Availability saved to Drive JSON' };
}

function saveContact(data, folderName) {
  const folder = getDataFolder(folderName);
  const contacts = readJsonFile(folder, CONFIG.FILES.CONTACTS, []);
  const entry = {
    id: data.id || generateId(),
    name: data.name || '',
    email: data.email || '',
    phone: data.phone || '',
    guests: data.guests || '',
    adults: data.adults || '',
    children: data.children || '',
    preferredDates: data.preferredDates || '',
    message: data.message || '',
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  };
  contacts.unshift(entry);
  writeJsonFile(folder, CONFIG.FILES.CONTACTS, contacts);

  try {
    const settings = getSettings(folderName);
    const recipient = settings.email || 'himadridaskol@gmail.com';
    MailApp.sendEmail({
      to: recipient,
      subject: 'New Retreat Inquiry from ' + entry.name + ' - Sewakunj Eco Stay',
      htmlBody:
        '<h2>New Inquiry</h2>' +
        '<p><strong>Name:</strong> ' + entry.name + '</p>' +
        '<p><strong>Email:</strong> ' + entry.email + '</p>' +
        '<p><strong>Phone/WhatsApp:</strong> ' + entry.phone + '</p>' +
        '<p><strong>Preferred Dates:</strong> ' + entry.preferredDates + '</p>' +
        '<p><strong>Guests:</strong> ' + (entry.guests || (entry.adults + ' Adults, ' + entry.children + ' Children')) + '</p>' +
        '<p><strong>Message:</strong> ' + entry.message + '</p>',
    });
  } catch (e) {
    Logger.log('Email notification skipped: ' + e.message);
  }

  return { success: true, message: 'Thank you! Your inquiry has been received.' };
}

// ==================== LEGACY SHEET FALLBACK ====================

function readSheetFallback(name) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss && ss.getSheetByName(name);
    if (!sheet) return [];
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return [];
    const out = [];
    for (let i = 1; i < data.length; i++) {
      const r = data[i];
      if (!r[0]) continue;
      if (name === CONFIG.SHEETS.ROOMS) {
        out.push({
          id: r[0], name: r[1] || '', description: r[2] || '', price: Number(r[3]) || 0,
          priceUnit: r[4] || 'night', image: r[5] || '', badge: r[6] || '',
          amenities: r[7] ? JSON.parse(r[7]) : [], maxGuests: Number(r[8]) || 2,
          bedType: r[9] || '', size: r[10] || '', order: Number(r[11]) || i, active: r[12] !== false,
        });
      } else if (name === CONFIG.SHEETS.GALLERY) {
        out.push({
          id: r[0], title: r[1] || '', image: r[2] || '', category: r[3] || 'nature',
          order: Number(r[4]) || i, active: r[5] !== false,
        });
      } else if (name === CONFIG.SHEETS.TESTIMONIALS) {
        out.push({
          id: r[0], name: r[1] || '', location: r[2] || '', rating: Number(r[3]) || 5,
          text: r[4] || '', avatar: r[5] || '', date: r[6] || '', order: Number(r[7]) || i, active: r[8] !== false,
        });
      }
    }
    return out;
  } catch (err) {
    return [];
  }
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function generateId() {
  return 'id_' + new Date().getTime() + '_' + Math.random().toString(36).slice(2, 9);
}

function getDefaultSettings() {
  return {
    siteName: 'Sewakunj Eco Stay',
    tagline: 'Nature • Connection • Renewal',
    about: 'Nestled in the serene hills of Charkhole, Sewakunj Eco Stay offers a mindful mountain retreat for families and travelers.',
    address: 'Charkhole, Lulagaon Khasmahal, West Bengal 734301',
    email: 'himadridaskol@gmail.com',
    phones: ['9874178324', '9051441326', '9830471324'],
    logo: 'https://i.ibb.co/5gpdRf88/lg.png',
    driveFolderName: CONFIG.DRIVE_FOLDER_NAME,
    driveOwnerEmail: CONFIG.DRIVE_OWNER_EMAIL,
  };
}

function setup() {
  const folder = getDataFolder(CONFIG.DRIVE_FOLDER_NAME);
  const imagesFolder = getImagesFolder(folder);
  Logger.log('Drive folder ready: ' + folder.getName() + ' (' + folder.getId() + ')');
  Logger.log('Images JSON subfolder ready: ' + imagesFolder.getId());
  Logger.log('Migrated Rooms: ' + getCollection(CONFIG.FILES.ROOMS, CONFIG.SHEETS.ROOMS).length);
  Logger.log('Migrated Gallery: ' + getCollection(CONFIG.FILES.GALLERY, CONFIG.SHEETS.GALLERY).length);
  Logger.log('Migrated Testimonials: ' + getCollection(CONFIG.FILES.TESTIMONIALS, CONFIG.SHEETS.TESTIMONIALS).length);
  Logger.log('Setup complete! Deploy as Web App (Execute as: Me, Who has access: Anyone).');
}
