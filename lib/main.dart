import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'detail_screen.dart';
import 'edit_screen.dart';
import 'models.dart';
import 'store.dart';
import 'widgets.dart';

final store = Store();

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await store.load();
  runApp(const ResolusiApp());
}

class ResolusiApp extends StatelessWidget {
  const ResolusiApp({super.key});

  @override
  Widget build(BuildContext context) {
    ThemeData theme(Brightness b) => ThemeData(
          colorSchemeSeed: const Color(0xFF4F46E5),
          brightness: b,
          useMaterial3: true,
          cardTheme: const CardThemeData(elevation: 0, margin: EdgeInsets.zero),
        );
    return MaterialApp(
      title: 'Resolusi 2027',
      debugShowCheckedModeBanner: false,
      theme: theme(Brightness.light),
      darkTheme: theme(Brightness.dark),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String? _filter; // category filter

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final cats = {for (final r in store.items) r.category}.toList()..sort();
        final shown = _filter == null ? store.items : store.items.where((r) => r.category == _filter).toList();
        return Scaffold(
          appBar: AppBar(
            title: const Text('Resolusi 2027', style: TextStyle(fontWeight: FontWeight.w700)),
            actions: [
              PopupMenuButton<String>(
                onSelected: (v) => v == 'export' ? _export() : _import(),
                itemBuilder: (_) => const [
                  PopupMenuItem(value: 'export', child: Text('Salin backup')),
                  PopupMenuItem(value: 'import', child: Text('Pulihkan dari backup')),
                ],
              ),
            ],
          ),
          floatingActionButton: FloatingActionButton.extended(
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const EditScreen())),
            icon: const Icon(Icons.add),
            label: const Text('Resolusi baru'),
          ),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 100),
            children: [
              const _SummaryCard(),
              const SizedBox(height: 16),
              if (cats.length > 1)
                SizedBox(
                  height: 40,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    children: [
                      _chip('Semua', _filter == null, () => setState(() => _filter = null)),
                      for (final c in cats) _chip(c, _filter == c, () => setState(() => _filter = c)),
                    ],
                  ),
                ),
              if (cats.length > 1) const SizedBox(height: 8),
              if (store.items.isEmpty) const _EmptyState(),
              for (final r in shown) ...[
                ResolutionCard(
                  r: r,
                  onTap: () => Navigator.push(
                      context, MaterialPageRoute(builder: (_) => DetailScreen(id: r.id))),
                ),
                const SizedBox(height: 10),
              ],
            ],
          ),
        );
      },
    );
  }

  Widget _chip(String label, bool sel, VoidCallback onTap) => Padding(
        padding: const EdgeInsets.only(right: 8),
        child: ChoiceChip(label: Text(label), selected: sel, onSelected: (_) => onTap()),
      );

  Future<void> _export() async {
    await Clipboard.setData(ClipboardData(text: store.exportJson()));
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
        content: Text('Backup disalin. Tempel & simpan di catatan / chat ke diri sendiri.')));
  }

  Future<void> _import() async {
    final ctrl = TextEditingController();
    final clip = await Clipboard.getData('text/plain');
    if (clip?.text != null && clip!.text!.trim().startsWith('{')) ctrl.text = clip.text!;
    if (!mounted) return;
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Pulihkan backup'),
        content: Column(mainAxisSize: MainAxisSize.min, children: [
          const Text('Data sekarang akan DIGANTI dengan isi backup.'),
          const SizedBox(height: 12),
          TextField(
            controller: ctrl,
            maxLines: 5,
            decoration: const InputDecoration(border: OutlineInputBorder(), hintText: 'Tempel teks backup di sini'),
          ),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Batal')),
          FilledButton(onPressed: () => Navigator.pop(ctx, true), child: const Text('Pulihkan')),
        ],
      ),
    );
    if (ok != true) return;
    try {
      await store.importJson(ctrl.text.trim());
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Backup berhasil dipulihkan')));
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Teks backup tidak valid')));
    }
  }
}

class _SummaryCard extends StatelessWidget {
  const _SummaryCard();

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final yp = yearProgress();
    final days = daysUntilYear();
    final overall = store.overallProgress;
    final done = store.items.where((r) => r.progress >= 1).length;
    final behind = store.items.where((r) => paceOf(r.progress) == Pace.behind).length;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        gradient: LinearGradient(
          colors: [cs.primary, Color.lerp(cs.primary, cs.tertiary, .6)!],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
      ),
      child: DefaultTextStyle(
        style: TextStyle(color: cs.onPrimary),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(children: [
            ProgressRing(value: overall, size: 84, color: cs.onPrimary, track: cs.onPrimary.withValues(alpha: .25),
                child: Text('${(overall * 100).round()}%',
                    style: TextStyle(color: cs.onPrimary, fontSize: 20, fontWeight: FontWeight.w800))),
            const SizedBox(width: 18),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Text('Progress keseluruhan', style: TextStyle(fontSize: 13)),
                const SizedBox(height: 4),
                Text('${store.items.length} resolusi · $done tercapai',
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
                if (behind > 0) ...[
                  const SizedBox(height: 4),
                  Text('$behind perlu dikejar', style: const TextStyle(fontSize: 13)),
                ],
              ]),
            ),
          ]),
          const SizedBox(height: 18),
          Text(
            days > 0 ? '$days hari lagi menuju 2027 — siapkan resolusimu!' : 'Tahun 2027 sudah berjalan ${(yp * 100).toStringAsFixed(1)}%',
            style: const TextStyle(fontSize: 13),
          ),
          const SizedBox(height: 6),
          ClipRRect(
            borderRadius: BorderRadius.circular(99),
            child: LinearProgressIndicator(
              value: yp,
              minHeight: 6,
              color: cs.onPrimary,
              backgroundColor: cs.onPrimary.withValues(alpha: .25),
            ),
          ),
        ]),
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 48),
      child: Column(children: [
        const Text('✨', style: TextStyle(fontSize: 48)),
        const SizedBox(height: 12),
        Text('Belum ada resolusi', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 4),
        Text('Tekan "Resolusi baru" untuk mulai.',
            style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant)),
      ]),
    );
  }
}
