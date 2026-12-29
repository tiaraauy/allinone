import 'package:flutter/material.dart';

import 'main.dart';
import 'models.dart';

class EditScreen extends StatefulWidget {
  final String? id;
  const EditScreen({super.key, this.id});

  @override
  State<EditScreen> createState() => _EditScreenState();
}

class _EditScreenState extends State<EditScreen> {
  final _form = GlobalKey<FormState>();
  late final Resolution? _existing = widget.id == null ? null : store.byId(widget.id!);

  late final _title = TextEditingController(text: _existing?.title ?? '');
  late final _notes = TextEditingController(text: _existing?.notes ?? '');
  late final _target = TextEditingController(text: _existing == null ? '' : fmtRaw(_existing.target));
  late final _unit = TextEditingController(text: _existing?.unit ?? '');
  late final _days = TextEditingController(text: '${_existing?.habitTargetDays ?? 200}');
  final _newStep = TextEditingController();

  late String _emoji = _existing?.emoji ?? kEmojis.first;
  late String _category = _existing?.category ?? kCategories.first;
  late int _color = _existing?.color ?? kColors.first;
  late ResType _type = _existing?.type ?? ResType.target;
  late final List<Milestone> _steps = [
    for (final m in _existing?.milestones ?? <Milestone>[]) Milestone(m.title, done: m.done, doneAt: m.doneAt)
  ];

  static String fmtRaw(double v) => v == v.roundToDouble() ? v.round().toString() : v.toString();

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Scaffold(
      appBar: AppBar(
        title: Text(_existing == null ? 'Resolusi baru' : 'Ubah resolusi'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: FilledButton(onPressed: _save, child: const Text('Simpan')),
          ),
        ],
      ),
      body: Form(
        key: _form,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _title,
              textCapitalization: TextCapitalization.sentences,
              decoration: const InputDecoration(labelText: 'Resolusi kamu', hintText: 'Misal: Baca 24 buku', border: OutlineInputBorder()),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Wajib diisi' : null,
            ),
            const SizedBox(height: 20),
            _label('Ikon'),
            Wrap(spacing: 8, runSpacing: 8, children: [
              for (final e in kEmojis)
                InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: () => setState(() => _emoji = e),
                  child: Container(
                    width: 44,
                    height: 44,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(12),
                      color: e == _emoji ? Color(_color).withValues(alpha: .2) : cs.surfaceContainerHighest,
                      border: Border.all(color: e == _emoji ? Color(_color) : Colors.transparent, width: 2),
                    ),
                    child: Text(e, style: const TextStyle(fontSize: 22)),
                  ),
                ),
            ]),
            const SizedBox(height: 20),
            _label('Warna'),
            Wrap(spacing: 10, children: [
              for (final c in kColors)
                GestureDetector(
                  onTap: () => setState(() => _color = c),
                  child: CircleAvatar(
                    radius: 17,
                    backgroundColor: Color(c),
                    child: c == _color ? const Icon(Icons.check, color: Colors.white, size: 18) : null,
                  ),
                ),
            ]),
            const SizedBox(height: 20),
            DropdownButtonFormField<String>(
              initialValue: _category,
              decoration: const InputDecoration(labelText: 'Kategori', border: OutlineInputBorder()),
              items: [for (final c in kCategories) DropdownMenuItem(value: c, child: Text(c))],
              onChanged: (v) => setState(() => _category = v!),
            ),
            const SizedBox(height: 20),
            _label('Cara mengukur progress'),
            RadioGroup<ResType>(
              groupValue: _type,
              onChanged: (v) => setState(() => _type = v!),
              child: Column(children: [
                for (final t in ResType.values)
                  RadioListTile<ResType>(
                    value: t,
                    contentPadding: EdgeInsets.zero,
                    title: Text(t.label),
                    subtitle: Text(t.hint, style: const TextStyle(fontSize: 12)),
                  ),
              ]),
            ),
            const SizedBox(height: 12),
            ..._typeFields(),
            const SizedBox(height: 20),
            TextFormField(
              controller: _notes,
              maxLines: 3,
              textCapitalization: TextCapitalization.sentences,
              decoration: const InputDecoration(
                  labelText: 'Kenapa ini penting? (opsional)', border: OutlineInputBorder(), alignLabelWithHint: true),
            ),
            const SizedBox(height: 40),
          ],
        ),
      ),
    );
  }

  Widget _label(String s) => Padding(
        padding: const EdgeInsets.only(bottom: 8),
        child: Text(s, style: Theme.of(context).textTheme.labelLarge),
      );

  List<Widget> _typeFields() {
    switch (_type) {
      case ResType.target:
        return [
          Row(children: [
            Expanded(
              child: TextFormField(
                controller: _target,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(labelText: 'Target', border: OutlineInputBorder()),
                validator: (v) {
                  if (_type != ResType.target) return null;
                  final n = double.tryParse((v ?? '').replaceAll(',', '.'));
                  return (n == null || n <= 0) ? 'Isi angka > 0' : null;
                },
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: TextFormField(
                controller: _unit,
                decoration: const InputDecoration(labelText: 'Satuan', hintText: 'buku, km, Rp', border: OutlineInputBorder()),
              ),
            ),
          ]),
        ];
      case ResType.habit:
        return [
          TextFormField(
            controller: _days,
            keyboardType: TextInputType.number,
            decoration: const InputDecoration(
                labelText: 'Target jumlah hari dalam setahun',
                helperText: 'Misal 3x seminggu ≈ 156 hari, setiap hari = 365',
                border: OutlineInputBorder()),
            validator: (v) {
              if (_type != ResType.habit) return null;
              final n = int.tryParse(v ?? '');
              return (n == null || n <= 0 || n > 365) ? 'Isi 1–365' : null;
            },
          ),
        ];
      case ResType.checklist:
        return [
          for (var i = 0; i < _steps.length; i++)
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: CircleAvatar(radius: 14, child: Text('${i + 1}', style: const TextStyle(fontSize: 12))),
              title: Text(_steps[i].title),
              trailing: IconButton(
                icon: const Icon(Icons.close),
                onPressed: () => setState(() => _steps.removeAt(i)),
              ),
            ),
          Row(children: [
            Expanded(
              child: TextField(
                controller: _newStep,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(labelText: 'Tambah langkah', border: OutlineInputBorder()),
                onSubmitted: (_) => _addStep(),
              ),
            ),
            const SizedBox(width: 8),
            IconButton.filledTonal(onPressed: _addStep, icon: const Icon(Icons.add)),
          ]),
        ];
    }
  }

  void _addStep() {
    final t = _newStep.text.trim();
    if (t.isEmpty) return;
    setState(() {
      _steps.add(Milestone(t));
      _newStep.clear();
    });
  }

  Future<void> _save() async {
    if (!_form.currentState!.validate()) return;
    if (_newStep.text.trim().isNotEmpty) _addStep();
    if (_type == ResType.checklist && _steps.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Tambahkan minimal 1 langkah')));
      return;
    }
    final r = _existing ??
        Resolution(id: DateTime.now().microsecondsSinceEpoch.toString(), title: '');
    r
      ..title = _title.text.trim()
      ..notes = _notes.text.trim()
      ..emoji = _emoji
      ..category = _category
      ..color = _color
      ..type = _type
      ..unit = _unit.text.trim()
      ..milestones = _steps;
    final t = double.tryParse(_target.text.replaceAll(',', '.'));
    if (t != null && t > 0) r.target = t;
    final d = int.tryParse(_days.text);
    if (d != null && d > 0) r.habitTargetDays = d;
    await store.upsert(r);
    if (mounted) Navigator.pop(context);
  }
}
