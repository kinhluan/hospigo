import type { FloorData, Department, PatientFlow } from './types';

// ============================================================
// DESIGN PRINCIPLES:
// - Rooms are large colored boxes with labels
// - Corridors are rendered as wide bands (not individual dots)
// - Elevator/Stairs are distinct labeled areas
// - Each room has a "door node" where pathfinding connects
// - Paths run IN corridors, not through rooms
// ============================================================

// ============================================================
// FLOOR 1: Sảnh chính, Tiếp nhận, Cấp cứu, Xét nghiệm, Nhà thuốc
// ============================================================
export const floor1: FloorData = {
  level: 1,
  name: 'Tầng 1 - Sảnh & Dịch vụ',
  width: 960,
  height: 580,
  nodes: [
    // ── Entrance & Lobby (bottom) ──
    { id: 'entrance', name: 'Cổng chính', floor: 1, x: 480, y: 540, type: 'entrance', icon: '🚪' },
    { id: 'lobby', name: 'Sảnh chính', floor: 1, x: 480, y: 460, type: 'area', icon: '🏛️' },

    // ── Counters (bottom row) ──
    { id: 'bhyt-counter', name: 'Quầy BHYT', floor: 1, x: 200, y: 460, type: 'counter', icon: '🏥' },
    { id: 'reception', name: 'Tiếp nhận', floor: 1, x: 340, y: 460, type: 'counter', icon: '📋' },
    { id: 'payment', name: 'Thu ngân', floor: 1, x: 620, y: 460, type: 'counter', icon: '💰' },

    // ── Main Corridor (horizontal band at y=300) ──
    { id: 'c1-main', name: 'Hành lang chính', floor: 1, x: 480, y: 300, type: 'corridor' },
    { id: 'c1-left', name: 'Ngã ba trái', floor: 1, x: 260, y: 300, type: 'corridor' },
    { id: 'c1-right', name: 'Ngã ba phải', floor: 1, x: 700, y: 300, type: 'corridor' },

    // ── Vertical branches to rooms ──
    { id: 'c1-to-emergency', name: 'Lối Cấp cứu', floor: 1, x: 130, y: 210, type: 'corridor' },
    { id: 'c1-to-lab', name: 'Lối Xét nghiệm', floor: 1, x: 350, y: 210, type: 'corridor' },
    { id: 'c1-to-pharmacy', name: 'Lối Nhà thuốc', floor: 1, x: 610, y: 210, type: 'corridor' },
    { id: 'c1-to-ultrasound', name: 'Lối Siêu âm', floor: 1, x: 830, y: 210, type: 'corridor' },

    // ── Elevator & Stairs ──
    { id: 'elevator-1', name: 'Thang máy', floor: 1, x: 480, y: 360, type: 'elevator', icon: '🛗' },
    { id: 'stairs-1', name: 'Cầu thang', floor: 1, x: 560, y: 360, type: 'stairs', icon: '🪜' },

    // ── Room door nodes ──
    { id: 'emergency', name: 'Cấp cứu', floor: 1, x: 130, y: 140, type: 'room', department: 'Cấp cứu', icon: '🚑' },
    { id: 'lab', name: 'Xét nghiệm', floor: 1, x: 350, y: 140, type: 'room', department: 'Xét nghiệm', icon: '🔬' },
    { id: 'pharmacy', name: 'Nhà thuốc', floor: 1, x: 610, y: 140, type: 'room', department: 'Dược', icon: '💊' },
    { id: 'ultrasound', name: 'Siêu âm', floor: 1, x: 830, y: 140, type: 'room', department: 'Chẩn đoán', icon: '📡' },
  ],
  edges: [
    // Entrance → Lobby
    { from: 'entrance', to: 'lobby', distance: 10 },
    // Lobby → Counters
    { from: 'lobby', to: 'reception', distance: 14 },
    { from: 'lobby', to: 'payment', distance: 14 },
    { from: 'reception', to: 'bhyt-counter', distance: 14 },
    // Lobby → Main corridor
    { from: 'lobby', to: 'elevator-1', distance: 10 },
    { from: 'elevator-1', to: 'c1-main', distance: 6 },
    // Corridor horizontal
    { from: 'c1-main', to: 'c1-left', distance: 22 },
    { from: 'c1-main', to: 'c1-right', distance: 22 },
    { from: 'c1-main', to: 'stairs-1', distance: 8 },
    // Corridor → Room branches (vertical)
    { from: 'c1-left', to: 'c1-to-emergency', distance: 12 },
    { from: 'c1-left', to: 'c1-to-lab', distance: 12 },
    { from: 'c1-right', to: 'c1-to-pharmacy', distance: 12 },
    { from: 'c1-right', to: 'c1-to-ultrasound', distance: 12 },
    // Room connections
    { from: 'c1-to-emergency', to: 'emergency', distance: 8 },
    { from: 'c1-to-lab', to: 'lab', distance: 8 },
    { from: 'c1-to-pharmacy', to: 'pharmacy', distance: 8 },
    { from: 'c1-to-ultrasound', to: 'ultrasound', distance: 8 },
  ],
  rooms: [
    { id: 'r-emergency', name: 'Cấp cứu', nodeId: 'emergency', x: 40, y: 50, width: 180, height: 130, floor: 1, department: 'Cấp cứu', color: '#ef4444' },
    { id: 'r-lab', name: 'Xét nghiệm', nodeId: 'lab', x: 260, y: 50, width: 180, height: 130, floor: 1, department: 'Xét nghiệm', color: '#8b5cf6' },
    { id: 'r-pharmacy', name: 'Nhà thuốc', nodeId: 'pharmacy', x: 520, y: 50, width: 180, height: 130, floor: 1, department: 'Dược', color: '#10b981' },
    { id: 'r-ultrasound', name: 'Siêu âm', nodeId: 'ultrasound', x: 740, y: 50, width: 180, height: 130, floor: 1, department: 'Chẩn đoán', color: '#3b82f6' },
    { id: 'r-bhyt', name: 'Quầy BHYT', nodeId: 'bhyt-counter', x: 120, y: 410, width: 160, height: 80, floor: 1, department: 'BHYT', color: '#f59e0b' },
    { id: 'r-reception', name: 'Tiếp nhận', nodeId: 'reception', x: 290, y: 410, width: 100, height: 80, floor: 1, department: 'Tiếp nhận', color: '#f59e0b' },
    { id: 'r-payment', name: 'Thu ngân', nodeId: 'payment', x: 550, y: 410, width: 140, height: 80, floor: 1, department: 'Tài chính', color: '#06b6d4' },
  ],
};

// ============================================================
// FLOOR 2: Khám bệnh các khoa
// ============================================================
export const floor2: FloorData = {
  level: 2,
  name: 'Tầng 2 - Khám bệnh',
  width: 960,
  height: 580,
  nodes: [
    // ── Bottom: Elevator/Stairs → Waiting ──
    { id: 'elevator-2', name: 'Thang máy', floor: 2, x: 440, y: 500, type: 'elevator', icon: '🛗' },
    { id: 'stairs-2', name: 'Cầu thang', floor: 2, x: 540, y: 500, type: 'stairs', icon: '🪜' },
    { id: 'waiting-2', name: 'Khu chờ khám', floor: 2, x: 490, y: 430, type: 'area', icon: '🪑' },

    // ── Main Corridor (horizontal band at y=280) ──
    { id: 'c2-main', name: 'Hành lang chính', floor: 2, x: 490, y: 280, type: 'corridor' },
    { id: 'c2-left', name: 'Ngã ba trái', floor: 2, x: 240, y: 280, type: 'corridor' },
    { id: 'c2-right', name: 'Ngã ba phải', floor: 2, x: 740, y: 280, type: 'corridor' },

    // ── Vertical branches to rooms ──
    { id: 'c2-to-internal', name: 'Lối Nội', floor: 2, x: 120, y: 210, type: 'corridor' },
    { id: 'c2-to-surgery', name: 'Lối Ngoại', floor: 2, x: 310, y: 210, type: 'corridor' },
    { id: 'c2-to-eye', name: 'Lối Mắt', floor: 2, x: 490, y: 210, type: 'corridor' },
    { id: 'c2-to-ent', name: 'Lối TMH', floor: 2, x: 660, y: 210, type: 'corridor' },
    { id: 'c2-to-dental', name: 'Lối RHM', floor: 2, x: 850, y: 210, type: 'corridor' },

    // ── Room door nodes ──
    { id: 'internal-med', name: 'Khám Nội', floor: 2, x: 120, y: 140, type: 'room', department: 'Nội khoa', icon: '🫀' },
    { id: 'surgery', name: 'Khám Ngoại', floor: 2, x: 310, y: 140, type: 'room', department: 'Ngoại khoa', icon: '🦴' },
    { id: 'eye', name: 'Khám Mắt', floor: 2, x: 490, y: 140, type: 'room', department: 'Mắt', icon: '👁️' },
    { id: 'ent', name: 'Khám TMH', floor: 2, x: 660, y: 140, type: 'room', department: 'TMH', icon: '👂' },
    { id: 'dental', name: 'RHM', floor: 2, x: 850, y: 140, type: 'room', department: 'RHM', icon: '🦷' },
  ],
  edges: [
    // Elevator/Stairs → Waiting
    { from: 'elevator-2', to: 'waiting-2', distance: 8 },
    { from: 'stairs-2', to: 'waiting-2', distance: 8 },
    // Waiting → Main corridor
    { from: 'waiting-2', to: 'c2-main', distance: 15 },
    // Corridor horizontal
    { from: 'c2-main', to: 'c2-left', distance: 25 },
    { from: 'c2-main', to: 'c2-right', distance: 25 },
    // Corridor → Room branches
    { from: 'c2-left', to: 'c2-to-internal', distance: 15 },
    { from: 'c2-left', to: 'c2-to-surgery', distance: 10 },
    { from: 'c2-main', to: 'c2-to-eye', distance: 8 },
    { from: 'c2-right', to: 'c2-to-ent', distance: 10 },
    { from: 'c2-right', to: 'c2-to-dental', distance: 15 },
    // Room connections
    { from: 'c2-to-internal', to: 'internal-med', distance: 8 },
    { from: 'c2-to-surgery', to: 'surgery', distance: 8 },
    { from: 'c2-to-eye', to: 'eye', distance: 8 },
    { from: 'c2-to-ent', to: 'ent', distance: 8 },
    { from: 'c2-to-dental', to: 'dental', distance: 8 },
  ],
  rooms: [
    { id: 'r-internal', name: 'Khám Nội', nodeId: 'internal-med', x: 30, y: 50, width: 180, height: 130, floor: 2, department: 'Nội khoa', color: '#ef4444' },
    { id: 'r-surgery', name: 'Khám Ngoại', nodeId: 'surgery', x: 225, y: 50, width: 170, height: 130, floor: 2, department: 'Ngoại khoa', color: '#f97316' },
    { id: 'r-eye', name: 'Khám Mắt', nodeId: 'eye', x: 410, y: 50, width: 160, height: 130, floor: 2, department: 'Mắt', color: '#3b82f6' },
    { id: 'r-ent', name: 'Khám TMH', nodeId: 'ent', x: 585, y: 50, width: 150, height: 130, floor: 2, department: 'TMH', color: '#8b5cf6' },
    { id: 'r-dental', name: 'RHM', nodeId: 'dental', x: 760, y: 50, width: 170, height: 130, floor: 2, department: 'RHM', color: '#06b6d4' },
    { id: 'r-waiting2', name: 'Khu chờ khám', nodeId: 'waiting-2', x: 320, y: 395, width: 340, height: 55, floor: 2, department: 'Chung', color: '#94a3b8' },
  ],
};

// ============================================================
// FLOOR 3: Chẩn đoán hình ảnh, Phẫu thuật
// ============================================================
export const floor3: FloorData = {
  level: 3,
  name: 'Tầng 3 - Cận lâm sàng',
  width: 960,
  height: 580,
  nodes: [
    // ── Bottom: Elevator & Stairs ──
    { id: 'elevator-3', name: 'Thang máy', floor: 3, x: 440, y: 500, type: 'elevator', icon: '🛗' },
    { id: 'stairs-3', name: 'Cầu thang', floor: 3, x: 540, y: 500, type: 'stairs', icon: '🪜' },

    // ── Main Corridor ──
    { id: 'c3-main', name: 'Hành lang chính', floor: 3, x: 490, y: 280, type: 'corridor' },
    { id: 'c3-left', name: 'Ngã ba trái', floor: 3, x: 240, y: 280, type: 'corridor' },
    { id: 'c3-right', name: 'Ngã ba phải', floor: 3, x: 740, y: 280, type: 'corridor' },

    // ── Vertical branches ──
    { id: 'c3-to-xray', name: 'Lối X-Quang', floor: 3, x: 130, y: 210, type: 'corridor' },
    { id: 'c3-to-ct', name: 'Lối CT', floor: 3, x: 340, y: 210, type: 'corridor' },
    { id: 'c3-to-mri', name: 'Lối MRI', floor: 3, x: 540, y: 210, type: 'corridor' },
    { id: 'c3-to-or', name: 'Lối Phẫu thuật', floor: 3, x: 830, y: 210, type: 'corridor' },

    // ── Room door nodes ──
    { id: 'xray', name: 'X-Quang', floor: 3, x: 130, y: 140, type: 'room', department: 'Chẩn đoán', icon: '☢️' },
    { id: 'ct-scan', name: 'CT Scanner', floor: 3, x: 340, y: 140, type: 'room', department: 'Chẩn đoán', icon: '🖥️' },
    { id: 'mri', name: 'MRI', floor: 3, x: 540, y: 140, type: 'room', department: 'Chẩn đoán', icon: '🧲' },
    { id: 'or', name: 'Phòng mổ', floor: 3, x: 830, y: 140, type: 'room', department: 'Phẫu thuật', icon: '🔪' },
  ],
  edges: [
    // Elevator/Stairs → Main corridor
    { from: 'elevator-3', to: 'c3-main', distance: 22 },
    { from: 'stairs-3', to: 'c3-main', distance: 22 },
    // Corridor horizontal
    { from: 'c3-main', to: 'c3-left', distance: 25 },
    { from: 'c3-main', to: 'c3-right', distance: 25 },
    // Corridor → Room branches
    { from: 'c3-left', to: 'c3-to-xray', distance: 15 },
    { from: 'c3-left', to: 'c3-to-ct', distance: 12 },
    { from: 'c3-main', to: 'c3-to-mri', distance: 8 },
    { from: 'c3-right', to: 'c3-to-or', distance: 15 },
    // Room connections
    { from: 'c3-to-xray', to: 'xray', distance: 8 },
    { from: 'c3-to-ct', to: 'ct-scan', distance: 8 },
    { from: 'c3-to-mri', to: 'mri', distance: 8 },
    { from: 'c3-to-or', to: 'or', distance: 8 },
  ],
  rooms: [
    { id: 'r-xray', name: 'X-Quang', nodeId: 'xray', x: 40, y: 50, width: 180, height: 130, floor: 3, department: 'Chẩn đoán', color: '#eab308' },
    { id: 'r-ct', name: 'CT Scanner', nodeId: 'ct-scan', x: 250, y: 50, width: 180, height: 130, floor: 3, department: 'Chẩn đoán', color: '#f97316' },
    { id: 'r-mri', name: 'MRI', nodeId: 'mri', x: 460, y: 50, width: 160, height: 130, floor: 3, department: 'Chẩn đoán', color: '#8b5cf6' },
    { id: 'r-or', name: 'Phòng mổ', nodeId: 'or', x: 740, y: 50, width: 180, height: 130, floor: 3, department: 'Phẫu thuật', color: '#ef4444' },
  ],
};

export const crossFloorEdges = [
  { from: 'elevator-1', to: 'elevator-2', distance: 5 },
  { from: 'elevator-2', to: 'elevator-3', distance: 5 },
  { from: 'stairs-1', to: 'stairs-2', distance: 8 },
  { from: 'stairs-2', to: 'stairs-3', distance: 8 },
];

export const allFloors: FloorData[] = [floor1, floor2, floor3];

export const departments: Department[] = [
  { id: 'reception', name: 'Tiếp nhận & Đăng ký', floor: 1, nodeId: 'reception', description: 'Đăng ký khám bệnh, đóng phí', icon: '📋', rooms: ['r-reception', 'r-bhyt'] },
  { id: 'emergency', name: 'Cấp cứu', floor: 1, nodeId: 'emergency', description: 'Khu cấp cứu 24/7', icon: '🚑', rooms: ['r-emergency'] },
  { id: 'lab', name: 'Xét nghiệm', floor: 1, nodeId: 'lab', description: 'Xét nghiệm máu, nước tiểu, sinh hóa', icon: '🔬', rooms: ['r-lab'] },
  { id: 'pharmacy', name: 'Nhà thuốc', floor: 1, nodeId: 'pharmacy', description: 'Lấy thuốc theo đơn', icon: '💊', rooms: ['r-pharmacy'] },
  { id: 'ultrasound', name: 'Siêu âm', floor: 1, nodeId: 'ultrasound', description: 'Siêu âm tổng quát, tim, bụng', icon: '📡', rooms: ['r-ultrasound'] },
  { id: 'internal', name: 'Nội khoa', floor: 2, nodeId: 'internal-med', description: 'Khám nội tổng quát, tim mạch, hô hấp', icon: '🫀', rooms: ['r-internal'] },
  { id: 'surgery-dept', name: 'Ngoại khoa', floor: 2, nodeId: 'surgery', description: 'Khám ngoại, chấn thương chỉnh hình', icon: '🦴', rooms: ['r-surgery'] },
  { id: 'eye-dept', name: 'Mắt', floor: 2, nodeId: 'eye', description: 'Khám mắt, đo thị lực', icon: '👁️', rooms: ['r-eye'] },
  { id: 'ent-dept', name: 'Tai Mũi Họng', floor: 2, nodeId: 'ent', description: 'Khám TMH, nội soi', icon: '👂', rooms: ['r-ent'] },
  { id: 'dental-dept', name: 'Răng Hàm Mặt', floor: 2, nodeId: 'dental', description: 'Khám răng, nhổ, trám, chỉnh nha', icon: '🦷', rooms: ['r-dental'] },
  { id: 'xray-dept', name: 'X-Quang', floor: 3, nodeId: 'xray', description: 'Chụp X-Quang', icon: '☢️', rooms: ['r-xray'] },
  { id: 'ct-dept', name: 'CT Scanner', floor: 3, nodeId: 'ct-scan', description: 'Chụp CT cắt lớp', icon: '🖥️', rooms: ['r-ct'] },
  { id: 'mri-dept', name: 'MRI', floor: 3, nodeId: 'mri', description: 'Chụp cộng hưởng từ', icon: '🧲', rooms: ['r-mri'] },
  { id: 'or-dept', name: 'Phẫu thuật', floor: 3, nodeId: 'or', description: 'Phòng mổ vô trùng', icon: '🔪', rooms: ['r-or'] },
];

export const patientFlows: PatientFlow[] = [
  {
    id: 'general',
    name: 'Khám tổng quát',
    description: 'Quy trình khám bệnh thông thường',
    steps: [
      { id: 's1', title: 'Đến cổng chính', description: 'Vào cổng bệnh viện, hướng về sảnh chính', location: 'entrance', floor: 1, icon: '🚪' },
      { id: 's2', title: 'Đăng ký khám', description: 'Quầy tiếp nhận: xuất trình CMND/CCCD + BHYT. Nhận số thứ tự.', location: 'reception', floor: 1, icon: '📋' },
      { id: 's3', title: 'Đóng phí (nếu không có BHYT)', description: 'Đóng phí khám tại quầy thu ngân', location: 'payment', floor: 1, icon: '💰', optional: true },
      { id: 's4', title: 'Lên tầng 2 chờ khám', description: 'Đi thang máy lên tầng 2, ngồi chờ tại khu chờ', location: 'waiting-2', floor: 2, icon: '🪑' },
      { id: 's5', title: 'Khám lâm sàng', description: 'Bác sĩ khám, hỏi bệnh, chỉ định xét nghiệm/chẩn đoán', location: 'internal-med', floor: 2, icon: '🩺' },
      { id: 's6', title: 'Xét nghiệm (nếu cần)', description: 'Xuống tầng 1 lấy máu', location: 'lab', floor: 1, icon: '🔬', optional: true },
      { id: 's7', title: 'Chẩn đoán hình ảnh (nếu cần)', description: 'Lên tầng 3 chụp X-Quang/CT', location: 'xray', floor: 3, icon: '☢️', optional: true },
      { id: 's8', title: 'Khám lại', description: 'Quay lại phòng khám với kết quả', location: 'internal-med', floor: 2, icon: '🩺' },
      { id: 's9', title: 'Lấy thuốc', description: 'Xuống tầng 1 lấy thuốc theo đơn', location: 'pharmacy', floor: 1, icon: '💊' },
      { id: 's10', title: 'Thanh toán & Ra về', description: 'Đóng phí (nếu còn), ra cổng', location: 'payment', floor: 1, icon: '✅' },
    ],
  },
  {
    id: 'specialist',
    name: 'Khám chuyên khoa',
    description: 'Khám theo chuyên khoa (Mắt, TMH, RHM...)',
    steps: [
      { id: 's1', title: 'Đến cổng chính', description: 'Vào cổng bệnh viện', location: 'entrance', floor: 1, icon: '🚪' },
      { id: 's2', title: 'Đăng ký khám chuyên khoa', description: 'Thông báo khám chuyên khoa tại quầy tiếp nhận', location: 'reception', floor: 1, icon: '📋' },
      { id: 's3', title: 'Đóng phí', description: 'Đóng phí khám chuyên khoa', location: 'payment', floor: 1, icon: '💰' },
      { id: 's4', title: 'Lên tầng 2', description: 'Đi đến phòng khám chuyên khoa', location: 'waiting-2', floor: 2, icon: '🪑' },
      { id: 's5', title: 'Khám chuyên khoa', description: 'Bác sĩ chuyên khoa khám và tư vấn', location: 'eye', floor: 2, icon: '👁️' },
      { id: 's6', title: 'Lấy thuốc', description: 'Lấy thuốc theo đơn (nếu có)', location: 'pharmacy', floor: 1, icon: '💊' },
      { id: 's7', title: 'Ra về', description: 'Thanh toán phát sinh (nếu có) và ra về', location: 'payment', floor: 1, icon: '✅' },
    ],
  },
  {
    id: 'emergency-flow',
    name: 'Cấp cứu',
    description: 'Quy trình cấp cứu - ưu tiên cao',
    steps: [
      { id: 's1', title: 'Đến cổng cấp cứu', description: 'Đi thẳng vào khu cấp cứu', location: 'entrance', floor: 1, icon: '🚪' },
      { id: 's2', title: 'Khu cấp cứu', description: 'Đưa bệnh nhân vào khu cấp cứu', location: 'emergency', floor: 1, icon: '🚑' },
      { id: 's3', title: 'Xét nghiệm cấp tốc', description: 'Lấy máu xét nghiệm ngay', location: 'lab', floor: 1, icon: '🔬', optional: true },
      { id: 's4', title: 'Chẩn đoán hình ảnh', description: 'Chụp CT/X-Quang nếu cần', location: 'ct-scan', floor: 3, icon: '🖥️', optional: true },
      { id: 's5', title: 'Phẫu thuật (nếu cần)', description: 'Đưa lên phòng mổ tầng 3', location: 'or', floor: 3, icon: '🔪', optional: true },
      { id: 's6', title: 'Nhập viện / Theo dõi', description: 'Theo dõi tại khu cấp cứu hoặc chuyển khoa', location: 'emergency', floor: 1, icon: '🏥' },
    ],
  },
];
