import 'package:flutter/material.dart';

import 'edit_screen.dart';
import 'main.dart';
import 'models.dart';
import 'widgets.dart';

const _bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const _hari = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
String fmtDate(DateTime d) => '${d.day} ${_bulan[d.month - 1]} ${d.year}';

class DetailScreen extends StatelessWidget {
  final String id;
  const DetailScreen({super.key, required this.id});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final r = store.byId(id);
        if (r == null) return const Scaffold();
        final cs = Theme.of(context).colorScheme;
        final color = Color(r.color);
        final pace = paceOf(r.progress);
        final yp = yearProgress();

        return Scaffold(
          appBar: AppBar(
            actions: [
              IconButton(
                tooltip: 'Ubah',
                icon: const Icon(Icons.edit_outlined),
                onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => EditScreen(id: id))),
              ),
              IconButton(
                tooltip: 'Hapus',
                icon: const Icon(Icons.delete_outline),
                onPressed: () => _delete(context, r),
              ),
            ],
          ),
          floatingActionButton: switch (r.type) {
            ResType.target => FloatingActionButton.extended(
                onPressed: () => _addLog(context, r),
                icon: const Icon(Icons.add),
                label: const Text('Catat progress'),
              ),
            _ => null,
          },
          body: ListView(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 100),
            children: [
              Row(children: [
                Text(r.emoji, style: const TextStyle(fontSize: 40)),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(r.title, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
                    Text(r.category, style: TextStyle(color: cs.onSurfaceVariant)),
                  ]),
                ),
              ]),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(color: color.withValues(alpha: .08), borderRadius: BorderRadius.circular(24)),
                child: Row(children: [
                  ProgressRing(
                    value: r.progress,
                    size: 110,
                    stroke: 11,
                    color: color,
                    track: color.withValues(alpha: .18),
                    child: Text('${(r.progress * 100).round()}%',
                        style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: color)),
                  ),
                  const SizedBox(width: 20),
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(r.progressLabel, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                      const SizedBox(height: 8),
                      PaceBadge(pace),
                      if (yp > 0 && pace != Pace.done) ...[
                        const SizedBox(height: 8),
                        Text('Idealnya sekarang: ${(yp * 100).round()}%',
                            style: TextStyle(fontSize: 13, color: cs.onSurfaceVariant)),
                      ],
                      if (r.type == ResType.habit) ...[
                        const SizedBox(height: 8),
                        Text('🔥 Streak ${r.streak} hari', style: const TextStyle(fontWeight: FontWeight.w600)),
                      ],
                    ]),
                  ),
                ]),
              ),
              if (r.notes.isNotEmpty) ...[
                const SizedBox(height: 16),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                      color: cs.surfaceContainerHighest.withValues(alpha: .5), borderRadius: BorderRadius.circular(16)),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Text('💡 '),
                    Expanded(child: Text(r.notes, style: const TextStyle(fontStyle: FontStyle.italic))),
                  ]),
                ),
              ],
              const SizedBox(height: 24),
              ...switch (r.type) {
                ResType.target => _targetBody(context, r),
                ResType.checklist => _checklistBody(context, r),
                ResType.habit => _habitBody(context, r),
              },
            ],
          ),
        );
      },
    );
  }

  // ---------- TARGET ----------
  List<Widget> _targetBody(BuildContext context, Resolution r) {
    final cs = Theme.of(context).colorScheme;
    final remaining = (r.target - r.current).clamp(0, double.infinity).toDouble();
    final now = DateTime.now();
    final end = DateTime(kYear + 1);
    final weeksLeft = now.isBefore(DateTime(kYear))
        ? 52.0
        : (end.difference(now).inDays / 7).clamp(1, 53).toDouble();
    final sorted = [...r.logs]..sort((a, b) => b.date.compareTo(a.date));
    return [
      if (remaining > 0)
        Text('Sisa ${fmtNum(remaining)} ${r.unit} → sekitar ${fmtNum((remaining / weeksLeft * 10).roundToDouble() / 10)} ${r.unit} per minggu',
            style: TextStyle(color: cs.onSurfaceVariant)),
      const SizedBox(height: 16),
      Text('Riwayat', style: Theme.of(context).textTheme.titleMedium),
      const SizedBox(height: 8),
      if (sorted.isEmpty)
        Text('Belum ada catatan. Tekan "Catat progress".', style: TextStyle(color: cs.onSurfaceVariant)),
      for (final e in sorted)
        Dismissible(
          key: ObjectKey(e),
          direction: DismissDirection.endToStart,
          background: Container(
            alignment: Alignment.centerRight,
            padding: const EdgeInsets.only(right: 20),
            color: cs.errorContainer,
            child: Icon(Icons.delete, color: cs.onErrorContainer),
          ),
          onDismissed: (_) {
            r.logs.remove(e);
            store.save();
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(
              content: const Text('Catatan dihapus'),
              action: SnackBarAction(label: 'Urungkan', onPressed: () {
                r.logs.add(e);
                store.save();
              }),
            ));
          },
          child: ListTile(
            contentPadding: EdgeInsets.zero,
            leading: CircleAvatar(
              backgroundColor: Color(r.color).withValues(alpha: .15),
              child: Text(e.amount >= 0 ? '+' : '−', style: TextStyle(color: Color(r.color), fontWeight: FontWeight.w800)),
            ),
            title: Text('${e.amount >= 0 ? '+' : ''}${fmtNum(e.amount)} ${r.unit}'),
            subtitle: Text([fmtDate(e.date), if (e.note.isNotEmpty) e.note].join(' · ')),
          ),
        ),
      if (sorted.isNotEmpty)
        Padding(
          padding: const EdgeInsets.only(top: 8),
          child: Text('Geser ke kiri untuk menghapus', style: TextStyle(fontSize: 12, color: cs.outline)),
        ),
    ];
  }

  Future<void> _addLog(BuildContext context, Resolution r) async {
    final amount = TextEditingController();
    final note = TextEditingController();
    var date = DateTime.now();
    final ok = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setS) => Padding(
          padding: EdgeInsets.fromLTRB(20, 0, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Catat progress', style: Theme.of(ctx).textTheme.titleLarge),
            const SizedBox(height: 16),
            TextField(
              controller: amount,
              autofocus: true,
              keyboardType: const TextInputType.numberWithOptions(decimal: true, signed: true),
              decoration: InputDecoration(
                labelText: 'Jumlah${r.unit.isNotEmpty ? ' (${r.unit})' : ''}',
                helperText: 'Pakai angka minus untuk koreksi',
                border: const OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: note,
              textCapitalization: TextCapitalization.sentences,
              decoration: const InputDecoration(labelText: 'Catatan (opsional)', border: OutlineInputBorder()),
            ),
            const SizedBox(height: 8),
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const Icon(Icons.event),
              title: Text(fmtDate(date)),
              trailing: const Text('Ubah'),
              onTap: () async {
                final d = await showDatePicker(
                    context: ctx, initialDate: date, firstDate: DateTime(kYear - 1), lastDate: DateTime(kYear, 12, 31));
                if (d != null) setS(() => date = d);
              },
            ),
            const SizedBox(height: 8),
            FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Simpan')),
          ]),
        ),
      ),
    );
    if (ok != true) return;
    final a = double.tryParse(amount.text.replaceAll(',', '.'));
    if (a == null || a == 0) return;
    r.logs.add(LogEntry(date, a, note.text.trim()));
    await store.save();
  }

  // ---------- CHECKLIST ----------
  List<Widget> _checklistBody(BuildContext context, Resolution r) {
    final cs = Theme.of(context).colorScheme;
    return [
      Text('Langkah-langkah', style: Theme.of(context).textTheme.titleMedium),
      const SizedBox(height: 8),
      for (final m in r.milestones)
        CheckboxListTile(
          contentPadding: EdgeInsets.zero,
          controlAffinity: ListTileControlAffinity.leading,
          activeColor: Color(r.color),
          value: m.done,
          title: Text(m.title,
              style: TextStyle(
                  decoration: m.done ? TextDecoration.lineThrough : null,
                  color: m.done ? cs.onSurfaceVariant : null)),
          subtitle: m.done && m.doneAt != null ? Text('Selesai ${fmtDate(m.doneAt!)}') : null,
          onChanged: (v) {
            m.done = v ?? false;
            m.doneAt = m.done ? DateTime.now() : null;
            store.save();
            if (r.progress >= 1 && m.done) _celebrate(context);
          },
        ),
    ];
  }

  // ---------- HABIT ----------
  List<Widget> _habitBody(BuildContext context, Resolution r) {
    final cs = Theme.of(context).colorScheme;
    final color = Color(r.color);
    final today = DateTime.now();
    final todayKey = dateKey(today);
    final doneToday = r.habitDays.contains(todayKey);

    // 6 weeks grid ending this week (Mon-first)
    final thisMonday = DateTime(today.year, today.month, today.day).subtract(Duration(days: today.weekday - 1));
    final start = thisMonday.subtract(const Duration(days: 7 * 5));

    final daysThisMonth = r.habitDays.where((k) => k.startsWith(todayKey.substring(0, 7))).length;

    return [
      SizedBox(
        height: 56,
        child: FilledButton.icon(
          style: FilledButton.styleFrom(
            backgroundColor: doneToday ? color : color.withValues(alpha: .12),
            foregroundColor: doneToday ? Colors.white : color,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          ),
          onPressed: () {
            _toggleDay(r, todayKey);
            if (!doneToday && r.progress >= 1) _celebrate(context);
          },
          icon: Icon(doneToday ? Icons.check_circle : Icons.radio_button_unchecked),
          label: Text(doneToday ? 'Sudah dilakukan hari ini 🎉' : 'Tandai selesai hari ini',
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        ),
      ),
      const SizedBox(height: 24),
      Row(children: [
        Expanded(child: Text('6 minggu terakhir', style: Theme.of(context).textTheme.titleMedium)),
        Text('Bulan ini: $daysThisMonth hari', style: TextStyle(color: cs.onSurfaceVariant, fontSize: 13)),
      ]),
      const SizedBox(height: 4),
      Text('Ketuk tanggal untuk mencentang hari yang terlewat', style: TextStyle(fontSize: 12, color: cs.outline)),
      const SizedBox(height: 12),
      Row(children: [
        for (final h in _hari)
          Expanded(child: Center(child: Text(h, style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant)))),
      ]),
      const SizedBox(height: 6),
      for (var w = 0; w < 6; w++)
        Padding(
          padding: const EdgeInsets.only(bottom: 6),
          child: Row(children: [
            for (var d = 0; d < 7; d++)
              Expanded(
                child: Builder(builder: (_) {
                  final day = start.add(Duration(days: w * 7 + d));
                  final k = dateKey(day);
                  final future = day.isAfter(today);
                  final on = r.habitDays.contains(k);
                  final isToday = k == todayKey;
                  return Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 3),
                    child: AspectRatio(
                      aspectRatio: 1,
                      child: InkWell(
                        borderRadius: BorderRadius.circular(10),
                        onTap: future ? null : () => _toggleDay(r, k),
                        child: Container(
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: on ? color : (future ? Colors.transparent : color.withValues(alpha: .08)),
                            borderRadius: BorderRadius.circular(10),
                            border: isToday ? Border.all(color: color, width: 2) : null,
                          ),
                          child: Text('${day.day}',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: on ? FontWeight.w700 : FontWeight.w400,
                                color: on ? Colors.white : (future ? cs.outlineVariant : cs.onSurface),
                              )),
                        ),
                      ),
                    ),
                  );
                }),
              ),
          ]),
        ),
    ];
  }

  void _toggleDay(Resolution r, String k) {
    if (!r.habitDays.remove(k)) r.habitDays.add(k);
    store.save();
  }

  void _celebrate(BuildContext context) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('🎉 Resolusi tercapai!'),
        content: const Text('Keren banget! Kamu berhasil menyelesaikan resolusi ini.'),
        actions: [FilledButton(onPressed: () => Navigator.pop(ctx), child: const Text('Mantap'))],
      ),
    );
  }

  Future<void> _delete(BuildContext context, Resolution r) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Hapus resolusi?'),
        content: Text('"${r.title}" dan semua progresnya akan dihapus.'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Batal')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Hapus')),
        ],
      ),
    );
    if (ok != true || !context.mounted) return;
    Navigator.pop(context);
    await store.remove(r.id);
  }
}
