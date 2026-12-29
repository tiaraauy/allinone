import 'dart:convert';

enum ResType { target, checklist, habit }

extension ResTypeLabel on ResType {
  String get label => switch (this) {
        ResType.target => 'Target angka',
        ResType.checklist => 'Checklist milestone',
        ResType.habit => 'Kebiasaan harian',
      };
  String get hint => switch (this) {
        ResType.target => 'Contoh: baca 24 buku, nabung Rp 20 juta, lari 500 km',
        ResType.checklist => 'Contoh: lulus kursus, pindah kerja — dipecah jadi langkah-langkah',
        ResType.habit => 'Contoh: olahraga, journaling, tidak jajan — dicentang tiap hari',
      };
}

const kCategories = [
  'Kesehatan',
  'Keuangan',
  'Karier',
  'Belajar',
  'Hubungan',
  'Hobi',
  'Spiritual',
  'Lainnya',
];

const kEmojis = ['🎯', '📚', '💪', '🏃', '💰', '🧘', '💼', '✈️', '🎨', '🍎', '💤', '❤️', '🌱', '🎸', '🧠', '🙏'];

const kColors = [0xFF4F46E5, 0xFF0D9488, 0xFFDB2777, 0xFFEA580C, 0xFF16A34A, 0xFF2563EB, 0xFF9333EA, 0xFFCA8A04];

String dateKey(DateTime d) =>
    '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

class LogEntry {
  final DateTime date;
  final double amount;
  final String note;
  LogEntry(this.date, this.amount, [this.note = '']);

  Map<String, dynamic> toJson() => {'d': date.toIso8601String(), 'a': amount, 'n': note};
  factory LogEntry.fromJson(Map<String, dynamic> j) =>
      LogEntry(DateTime.parse(j['d']), (j['a'] as num).toDouble(), j['n'] ?? '');
}

class Milestone {
  String title;
  bool done;
  DateTime? doneAt;
  Milestone(this.title, {this.done = false, this.doneAt});

  Map<String, dynamic> toJson() => {'t': title, 'x': done, 'at': doneAt?.toIso8601String()};
  factory Milestone.fromJson(Map<String, dynamic> j) =>
      Milestone(j['t'], done: j['x'] ?? false, doneAt: j['at'] == null ? null : DateTime.parse(j['at']));
}

class Resolution {
  final String id;
  String title;
  String emoji;
  String category;
  int color;
  ResType type;
  String notes;

  // target
  double target;
  String unit;
  List<LogEntry> logs;

  // checklist
  List<Milestone> milestones;

  // habit
  int habitTargetDays;
  Set<String> habitDays;

  Resolution({
    required this.id,
    required this.title,
    this.emoji = '🎯',
    this.category = 'Lainnya',
    this.color = 0xFF4F46E5,
    this.type = ResType.target,
    this.notes = '',
    this.target = 10,
    this.unit = '',
    List<LogEntry>? logs,
    List<Milestone>? milestones,
    this.habitTargetDays = 200,
    Set<String>? habitDays,
  })  : logs = logs ?? [],
        milestones = milestones ?? [],
        habitDays = habitDays ?? {};

  double get current => logs.fold(0.0, (s, e) => s + e.amount);

  /// 0..1
  double get progress {
    switch (type) {
      case ResType.target:
        if (target <= 0) return 0;
        return (current / target).clamp(0.0, 1.0);
      case ResType.checklist:
        if (milestones.isEmpty) return 0;
        return milestones.where((m) => m.done).length / milestones.length;
      case ResType.habit:
        if (habitTargetDays <= 0) return 0;
        return (habitDays.length / habitTargetDays).clamp(0.0, 1.0);
    }
  }

  String get progressLabel {
    switch (type) {
      case ResType.target:
        return '${fmtNum(current)} / ${fmtNum(target)} $unit'.trim();
      case ResType.checklist:
        return '${milestones.where((m) => m.done).length} / ${milestones.length} langkah';
      case ResType.habit:
        return '${habitDays.length} / $habitTargetDays hari';
    }
  }

  int get streak {
    var d = DateTime.now();
    if (!habitDays.contains(dateKey(d))) d = d.subtract(const Duration(days: 1));
    var n = 0;
    while (habitDays.contains(dateKey(d))) {
      n++;
      d = d.subtract(const Duration(days: 1));
    }
    return n;
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'emoji': emoji,
        'category': category,
        'color': color,
        'type': type.name,
        'notes': notes,
        'target': target,
        'unit': unit,
        'logs': logs.map((e) => e.toJson()).toList(),
        'milestones': milestones.map((e) => e.toJson()).toList(),
        'habitTargetDays': habitTargetDays,
        'habitDays': habitDays.toList()..sort(),
      };

  factory Resolution.fromJson(Map<String, dynamic> j) => Resolution(
        id: j['id'],
        title: j['title'],
        emoji: j['emoji'] ?? '🎯',
        category: j['category'] ?? 'Lainnya',
        color: j['color'] ?? 0xFF4F46E5,
        type: ResType.values.byName(j['type'] ?? 'target'),
        notes: j['notes'] ?? '',
        target: (j['target'] as num?)?.toDouble() ?? 10,
        unit: j['unit'] ?? '',
        logs: (j['logs'] as List? ?? []).map((e) => LogEntry.fromJson(e)).toList(),
        milestones: (j['milestones'] as List? ?? []).map((e) => Milestone.fromJson(e)).toList(),
        habitTargetDays: j['habitTargetDays'] ?? 200,
        habitDays: (j['habitDays'] as List? ?? []).cast<String>().toSet(),
      );

  static String encodeAll(List<Resolution> list) =>
      jsonEncode({'v': 1, 'items': list.map((e) => e.toJson()).toList()});

  static List<Resolution> decodeAll(String s) {
    final j = jsonDecode(s);
    final items = j is Map ? j['items'] as List : j as List;
    return items.map((e) => Resolution.fromJson(Map<String, dynamic>.from(e))).toList();
  }
}

String fmtNum(double v) {
  if (v == v.roundToDouble()) {
    final s = v.round().toString();
    // thousand separators (Indonesian style uses dots)
    final buf = StringBuffer();
    final neg = s.startsWith('-');
    final digits = neg ? s.substring(1) : s;
    for (var i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) buf.write('.');
      buf.write(digits[i]);
    }
    return (neg ? '-' : '') + buf.toString();
  }
  return v.toStringAsFixed(1).replaceAll('.', ',');
}

const kYear = 2027;

/// Fraction of 2027 elapsed (0 before the year starts, 1 after it ends).
double yearProgress([DateTime? now]) {
  now ??= DateTime.now();
  final start = DateTime(kYear);
  final end = DateTime(kYear + 1);
  if (now.isBefore(start)) return 0;
  if (now.isAfter(end)) return 1;
  return now.difference(start).inSeconds / end.difference(start).inSeconds;
}

int daysUntilYear([DateTime? now]) {
  now ??= DateTime.now();
  final today = DateTime(now.year, now.month, now.day);
  return DateTime(kYear).difference(today).inDays;
}

enum Pace { notStarted, ahead, onTrack, behind, done }

Pace paceOf(double progress, [DateTime? now]) {
  if (progress >= 1) return Pace.done;
  final yp = yearProgress(now);
  if (yp == 0) return Pace.notStarted;
  if (progress >= yp + 0.05) return Pace.ahead;
  if (progress >= yp - 0.05) return Pace.onTrack;
  return Pace.behind;
}

extension PaceLabel on Pace {
  String get label => switch (this) {
        Pace.notStarted => 'Belum mulai',
        Pace.ahead => 'Lebih cepat',
        Pace.onTrack => 'Sesuai jadwal',
        Pace.behind => 'Tertinggal',
        Pace.done => 'Tercapai!',
      };
}
