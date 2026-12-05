import type { RegistryGate, RegistryPassport } from '../data/verifiedRegistry';

export interface WorkspaceFileResult {
  id: string;
  name: string;
  mimeType?: string;
  webViewLink?: string;
}

export async function listRecentWorkspaceFiles(
  accessToken: string
): Promise<WorkspaceFileResult[]> {
  const query = encodeURIComponent(
    "trashed = false and (mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'application/vnd.google-apps.presentation' or mimeType = 'text/csv')"
  );
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&pageSize=8&fields=files(id,name,mimeType,webViewLink)&orderBy=modifiedTime desc`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive API error (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return Array.isArray(data.files) ? data.files : [];
}

export async function uploadCsvToDrive(
  accessToken: string,
  filename: string,
  csvContent: string
): Promise<WorkspaceFileResult> {
  const metadata = {
    name: filename,
    mimeType: 'text/csv',
  };

  const boundary = '-------mhpss_audit_boundary_2026';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const multipartBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: text/csv; charset=UTF-8\r\n\r\n' +
    csvContent +
    closeDelimiter;

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Drive upload failed (${res.status}): ${errText}`);
  }
  return await res.json();
}

export async function createAuditGoogleSheet(
  accessToken: string,
  title: string,
  rows: RegistryPassport[],
  gates: RegistryGate[]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: 'Registry_Passports' } },
        { properties: { title: 'Verification_Gates' } },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Sheets create failed (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  const spreadsheetId: string = created.spreadsheetId;
  const spreadsheetUrl: string = created.spreadsheetUrl;

  const registryValues = [
    [
      'Code',
      'Name',
      '15s Plain Title',
      'Value',
      'Display',
      'Unit',
      'Period',
      'Origin (Source)',
      'Measurement Methodology',
      'Source URL',
      'Page / Table Locator',
      'Formula',
      'Connectedness',
      'Status',
      'Group',
      'Assumption Impact %',
    ],
    ...rows.map((r) => [
      r.code,
      r.name,
      r.plainLanguageTitle,
      r.value,
      r.displayValue,
      r.unit,
      r.period,
      r.origin,
      r.methodology,
      r.sourceUrl,
      r.pageLocator,
      r.formula,
      r.connectedness,
      r.status,
      r.group,
      r.unverifiedWeightPct,
    ]),
  ];

  const gateValues = [
    ['Gate ID', 'Rule ID', 'Title', 'Condition', 'Threshold', 'Action on Fail'],
    ...gates.map((g) => [g.gateId, g.ruleId, g.title, g.condition, g.threshold, g.actionOnFail]),
  ];

  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          { range: 'Registry_Passports!A1', values: registryValues },
          { range: 'Verification_Gates!A1', values: gateValues },
        ],
      }),
    }
  );

  if (!updateRes.ok) {
    const errText = await updateRes.text();
    throw new Error(`Sheets populate failed (${updateRes.status}): ${errText}`);
  }

  return { spreadsheetId, spreadsheetUrl };
}

export async function updateExistingGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  rows: RegistryPassport[]
): Promise<{ updatedRange: string; sheetTitle: string }> {
  // Fetch spreadsheet metadata first (never hardcode "Sheet1")
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!metaRes.ok) {
    const errText = await metaRes.text();
    throw new Error(`Sheets metadata error (${metaRes.status}): ${errText}`);
  }
  const meta = await metaRes.json();
  const sheetTitle: string = meta.sheets?.[0]?.properties?.title || 'Sheet1';

  const values = [
    [
      'Code',
      'Name',
      'Display Value',
      'Unit',
      'Period',
      'Origin',
      'Methodology',
      'Source URL',
      'Page Locator',
      'Formula',
      'Status',
      'Assumption %',
    ],
    ...rows.map((r) => [
      r.code,
      r.name,
      r.displayValue,
      r.unit,
      r.period,
      r.origin,
      r.methodology,
      r.sourceUrl,
      r.pageLocator,
      r.formula,
      r.status,
      r.unverifiedWeightPct,
    ]),
  ];

  const range = `${sheetTitle}!A1`;
  const putRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`Sheets update error (${putRes.status}): ${errText}`);
  }
  const putData = await putRes.json();
  return { updatedRange: putData.updatedRange || range, sheetTitle };
}

export async function createExecutiveSlidesDeck(
  accessToken: string,
  title: string,
  rows: RegistryPassport[]
): Promise<{ presentationId: string; presentationUrl: string }> {
  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Slides create failed (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  const presentationId: string = created.presentationId;
  const firstSlide = created.slides?.[0];

  const requests: unknown[] = [];
  if (firstSlide?.pageElements?.length >= 2) {
    const titleBoxId = firstSlide.pageElements[0].objectId;
    const subtitleBoxId = firstSlide.pageElements[1].objectId;
    requests.push(
      {
        insertText: {
          objectId: titleBoxId,
          insertionIndex: 0,
          text: 'MHPSS Україна · Аудит верифікованих даних',
        },
      },
      {
        insertText: {
          objectId: subtitleBoxId,
          insertionIndex: 0,
          text: `Усього рядків реєстру: ${rows.length} (0% непідтверджених даних) · WB HEAL: 655 000+ · ЕСОЗ ПМД 2025: >260 000 · WHO PM+ 5 сесій: 94.2% → 26.9%`,
        },
      }
    );
  }

  // Add second slide with TITLE_AND_BODY layout for registry summary
  const summarySlideId = 'mhpss_summary_slide_2';
  const bodyShapeId = 'mhpss_summary_body_2';
  const titleShapeId = 'mhpss_summary_title_2';
  requests.push(
    {
      createSlide: {
        objectId: summarySlideId,
        insertionIndex: 1,
        slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
        placeholderIdMappings: [
          { layoutPlaceholder: { type: 'TITLE', index: 0 }, objectId: titleShapeId },
          { layoutPlaceholder: { type: 'BODY', index: 0 }, objectId: bodyShapeId },
        ],
      },
    },
    {
      insertText: {
        objectId: titleShapeId,
        insertionIndex: 0,
        text: 'Верифіковані першоджерела та методології WB / MHI',
      },
    },
    {
      insertText: {
        objectId: bodyShapeId,
        insertionIndex: 0,
        text: rows
          .slice(0, 8)
          .map((r) => `${r.code}: ${r.name} — ${r.displayValue} ${r.unit} (${r.origin})`)
          .join('\n'),
      },
    }
  );

  if (requests.length > 0) {
    const batchRes = await fetch(
      `https://slides.googleapis.com/v1/presentations/${encodeURIComponent(presentationId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      }
    );
    if (!batchRes.ok) {
      const errText = await batchRes.text();
      throw new Error(`Slides batchUpdate failed (${batchRes.status}): ${errText}`);
    }
  }

  return {
    presentationId,
    presentationUrl: `https://docs.google.com/presentation/d/${presentationId}/edit`,
  };
}

let pickerScriptPromise: Promise<void> | null = null;

function loadGooglePickerApi(): Promise<void> {
  if (pickerScriptPromise) return pickerScriptPromise;

  pickerScriptPromise = new Promise((resolve, reject) => {
    const w = window as unknown as { gapi?: any; google?: any };
    if (w.gapi && w.google?.picker) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.onload = () => {
      w.gapi.load('picker', {
        callback: () => resolve(),
        onerror: () => reject(new Error('Failed to load Google Picker library')),
      });
    };
    script.onerror = () => reject(new Error('Failed to load https://apis.google.com/js/api.js'));
    document.head.appendChild(script);
  });

  return pickerScriptPromise;
}

export async function openGoogleDrivePicker(
  accessToken: string,
  onPicked: (file: WorkspaceFileResult) => void
): Promise<void> {
  await loadGooglePickerApi();
  const w = window as unknown as { google: any };
  const google = w.google;

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  const view = new google.picker.DocsView(google.picker.ViewId.DOCS);
  view.setIncludeFolders(false);

  const picker = new google.picker.PickerBuilder()
    .addView(view)
    .setOAuthToken(accessToken)
    .setOrigin(pickerOrigin)
    .setCallback((data: any) => {
      if (data.action === google.picker.Action.PICKED && data.docs?.[0]) {
        const doc = data.docs[0];
        onPicked({
          id: doc.id,
          name: doc.name,
          mimeType: doc.mimeType,
          webViewLink: doc.url,
        });
      }
    })
    .build();

  picker.setVisible(true);
}
