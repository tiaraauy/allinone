import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'models.dart';

class Store extends ChangeNotifier {
  static const _key = 'resolutions_v1';
  final List<Resolution> items = [];
  late SharedPreferences _prefs;

  Future<void> load() async {
    _prefs = await SharedPreferences.getInstance();
    final raw = _prefs.getString(_key);
    if (raw != null) {
      try {
        items.addAll(Resolution.decodeAll(raw));
      } catch (_) {}
    }
    notifyListeners();
  }

  Future<void> save() async {
    await _prefs.setString(_key, Resolution.encodeAll(items));
    notifyListeners();
  }

  Resolution? byId(String id) {
    for (final r in items) {
      if (r.id == id) return r;
    }
    return null;
  }

  Future<void> upsert(Resolution r) async {
    final i = items.indexWhere((e) => e.id == r.id);
    if (i >= 0) {
      items[i] = r;
    } else {
      items.add(r);
    }
    await save();
  }

  Future<void> remove(String id) async {
    items.removeWhere((e) => e.id == id);
    await save();
  }

  Future<void> reorder(int oldIndex, int newIndex) async {
    if (newIndex > oldIndex) newIndex--;
    items.insert(newIndex, items.removeAt(oldIndex));
    await save();
  }

  String exportJson() => Resolution.encodeAll(items);

  Future<void> importJson(String s) async {
    final list = Resolution.decodeAll(s);
    items
      ..clear()
      ..addAll(list);
    await save();
  }

  double get overallProgress {
    if (items.isEmpty) return 0;
    return items.fold(0.0, (s, r) => s + r.progress) / items.length;
  }
}
