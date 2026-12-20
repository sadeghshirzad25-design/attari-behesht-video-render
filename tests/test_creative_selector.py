import unittest

from creative_selector import select_style


class CreativeSelectorTests(unittest.TestCase):
    def test_six_essentials_uses_hybrid_and_topic_specific_style(self):
        result = select_style("سته ضروریه")
        self.assertEqual(result["base_visual_grammar"], "hybrid")
        self.assertEqual(result["category"], "six_essentials")
        self.assertIn(result["dominant_style"], {"documentary", "motion_graphics", "3d_visualization"})
        self.assertLessEqual(len(result["supporting_techniques"]), 2)

    def test_recent_dominant_style_is_avoided(self):
        result = select_style("سته ضروریه", ["documentary"])
        self.assertNotEqual(result["dominant_style"], "documentary")
        self.assertFalse(result["anti_repetition"]["dominant_style_repeated"])

    def test_plant_topic_routes_to_macro_or_documentary_or_3d(self):
        result = select_style("گیاه بابونه")
        self.assertEqual(result["category"], "plant")
        self.assertIn(result["dominant_style"], {"macro_botanical", "documentary", "3d_visualization"})

    def test_myth_busting_routes_to_dialogue_comparison_or_type(self):
        result = select_style("باور غلط درباره شایعه")
        self.assertEqual(result["category"], "myth_busting")
        self.assertIn(result["dominant_style"], {"dialogue", "comparison", "kinetic_type"})

    def test_falls_back_when_recent_history_covers_route(self):
        result = select_style("سته ضروریه", ["documentary", "motion_graphics", "3d_visualization"])
        self.assertNotIn(result["dominant_style"], {"documentary", "motion_graphics", "3d_visualization"})

    def test_publication_stays_locked(self):
        result = select_style("معرفی محصول")
        self.assertTrue(any("disabled" in item for item in result["production_constraints"]))


if __name__ == "__main__":
    unittest.main()
