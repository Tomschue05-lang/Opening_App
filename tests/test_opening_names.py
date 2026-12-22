from opening_trainer.opening_names import tree_names


def test_tree_names_cover_every_named_position_on_the_way(tmp_path):
    (tmp_path / "a.tsv").write_text(
        "eco\tname\tpgn\nB00\tKing's Pawn Game\t1. e4\nC40\tKing's Knight Opening\t1. e4 e5 2. Nf3\n", encoding="utf-8"
    )
    names = tree_names([["e4", "e5", "Nf3", "Nc6"], ["d4"]], tmp_path)
    assert names == {"e4": "King's Pawn Game", "e4 e5 Nf3": "King's Knight Opening"}


def test_tree_names_without_data_files(tmp_path):
    assert tree_names([["e4"]], tmp_path) == {}
